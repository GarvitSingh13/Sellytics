import type { Calculation } from '@/types';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ParseResult {
  calculations: Calculation[];
  warnings: string[];
  skippedRows: number;
}

export interface ParseError {
  message: string;
}

// ─── Column aliases ───────────────────────────────────────────────────────────
// Maps common CSV header variations → our canonical field names.

const COL_MAP: Record<string, string> = {
  // product name
  product: 'product_name',
  product_name: 'product_name',
  'product name': 'product_name',
  name: 'product_name',
  item: 'product_name',
  sku: 'product_name',
  title: 'product_name',

  // cost price
  cost: 'cost_price',
  cost_price: 'cost_price',
  'cost price': 'cost_price',
  cogs: 'cost_price',
  'unit cost': 'cost_price',

  // selling price
  price: 'selling_price',
  selling_price: 'selling_price',
  'selling price': 'selling_price',
  'sale price': 'selling_price',
  revenue: 'selling_price',
  amount: 'selling_price',
  total: 'selling_price',

  // fees
  fees: 'fees',
  fee: 'fees',
  platform_fee: 'fees',
  'platform fee': 'fees',
  commission: 'fees',

  // ad cost
  ad_cost: 'ad_cost',
  'ad cost': 'ad_cost',
  ads: 'ad_cost',
  marketing: 'ad_cost',
  advertising: 'ad_cost',
  spend: 'ad_cost',

  // profit
  profit: 'profit',
  net_profit: 'profit',
  'net profit': 'profit',
  earnings: 'profit',

  // date
  date: 'date',
  created_at: 'date',
  'order date': 'date',
  'sale date': 'date',
  timestamp: 'date',
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function parseNum(val: string | undefined): number {
  if (!val) return 0;
  const cleaned = val.replace(/[₹$,\s]/g, '').trim();
  const n = parseFloat(cleaned);
  return isNaN(n) ? 0 : n;
}

function parseDate(val: string | undefined): string {
  if (!val) return new Date().toISOString();
  const d = new Date(val);
  if (!isNaN(d.getTime())) return d.toISOString();
  // Try DD/MM/YYYY
  const parts = val.split(/[/\-.]/);
  if (parts.length === 3) {
    const [a, b, c] = parts;
    // Try both DD/MM/YYYY and MM/DD/YYYY
    const attempt1 = new Date(`${c}-${b.padStart(2, '0')}-${a.padStart(2, '0')}`);
    if (!isNaN(attempt1.getTime())) return attempt1.toISOString();
  }
  return new Date().toISOString();
}

function normalizeHeader(raw: string): string {
  return raw.trim().toLowerCase().replace(/[^a-z0-9 _]/g, '').replace(/\s+/g, ' ');
}

/** Splits a CSV line respecting quoted fields */
function splitCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current.trim());
  return result;
}

// ─── Main Parser ──────────────────────────────────────────────────────────────

/**
 * Parses a CSV File into Calculation[] compatible with the Sellytics data model.
 * Handles common header variations, currency symbols, and partial data gracefully.
 */
export async function parseCSV(file: File): Promise<ParseResult> {
  const text = await file.text();
  const lines = text.split(/\r?\n/).filter(l => l.trim().length > 0);

  if (lines.length < 2) {
    throw { message: 'CSV must have at least a header row and one data row.' } as ParseError;
  }

  // ── Map headers ────────────────────────────────────────────────────────────
  const rawHeaders = splitCSVLine(lines[0]);
  const headerMap: Record<number, string> = {};
  const unmapped: string[] = [];

  rawHeaders.forEach((raw, idx) => {
    const normalized = normalizeHeader(raw);
    const canonical = COL_MAP[normalized];
    if (canonical) {
      headerMap[idx] = canonical;
    } else {
      unmapped.push(raw);
    }
  });

  const warnings: string[] = [];
  if (unmapped.length > 0) {
    warnings.push(`Skipped unrecognised columns: ${unmapped.join(', ')}`);
  }
  if (!Object.values(headerMap).includes('product_name')) {
    warnings.push('No "product name" column found — all rows will use "Imported Item" as product name.');
  }
  if (!Object.values(headerMap).includes('selling_price')) {
    throw { message: 'CSV must have a selling price / revenue column.' } as ParseError;
  }

  // ── Parse rows ─────────────────────────────────────────────────────────────
  const calculations: Calculation[] = [];
  let skippedRows = 0;
  let rowId = 1;

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const cells = splitCSVLine(line);
    const row: Record<string, string> = {};

    Object.entries(headerMap).forEach(([idxStr, canonical]) => {
      row[canonical] = cells[parseInt(idxStr)] ?? '';
    });

    const sellingPrice = parseNum(row.selling_price);
    if (sellingPrice === 0) {
      skippedRows++;
      continue; // can't do anything useful without a price
    }

    const costPrice    = parseNum(row.cost_price);
    const fees         = parseNum(row.fees);
    const adCost       = parseNum(row.ad_cost);
    const productName  = row.product_name?.trim() || 'Imported Item';
    const date         = parseDate(row.date);

    // If profit is given directly, use it; otherwise compute from fields
    const computedProfit = sellingPrice - costPrice - fees - adCost;
    const profit = row.profit ? parseNum(row.profit) : computedProfit;
    const margin = sellingPrice > 0 ? (profit / sellingPrice) * 100 : 0;

    // Generate a stable pseudo-ID so deduplication works across re-uploads
    const id = `csv-${btoa(`${productName}-${sellingPrice}-${date}`).slice(0, 12)}-${rowId++}`;
    const productId = `csv-prod-${btoa(productName).slice(0, 8)}`;

    calculations.push({
      id,
      user_id: 'csv-import',
      product_id: productId,
      cost_price: costPrice,
      selling_price: sellingPrice,
      fees,
      ad_cost: adCost,
      profit,
      margin,
      created_at: date,
      products: { id: productId, name: productName },
    });
  }

  if (calculations.length === 0) {
    throw { message: 'No valid rows found. Check that your CSV has a selling price column with numeric values.' } as ParseError;
  }

  return { calculations, warnings, skippedRows };
}

// ─── Mock Shopify Dataset ─────────────────────────────────────────────────────

/** Pre-built realistic Shopify-style dataset for demo purposes. */
export function getMockShopifyData(): Calculation[] {
  const base = Date.now();
  const day = 86_400_000;

  const products = [
    { name: 'Wireless Earbuds Pro', cost: 850,  price: 2499, fees: 180, ads: 320 },
    { name: 'Minimalist Leather Wallet', cost: 320, price: 999,  fees: 90,  ads: 150 },
    { name: 'Smart Posture Corrector',   cost: 450, price: 1799, fees: 140, ads: 280 },
    { name: 'Bamboo Desk Organiser',     cost: 280, price: 799,  fees: 75,  ads: 100 },
    { name: 'UV Sanitiser Box',          cost: 600, price: 1999, fees: 160, ads: 380 },
  ];

  const calcs: Calculation[] = [];
  let idx = 0;

  products.forEach((p, pi) => {
    const pid = `shopify-prod-${pi + 1}`;
    // 5 sales per product over past 10 days
    for (let j = 0; j < 5; j++) {
      const priceVariance = p.price + (Math.random() - 0.5) * 100;
      const adsVariance   = p.ads  + (Math.random() - 0.5) * 50;
      const profit = priceVariance - p.cost - p.fees - adsVariance;
      const margin = (profit / priceVariance) * 100;
      calcs.push({
        id: `shopify-${pi}-${j}`,
        user_id: 'shopify-demo',
        product_id: pid,
        cost_price: p.cost,
        selling_price: Math.round(priceVariance),
        fees: p.fees,
        ad_cost: Math.round(adsVariance),
        profit: Math.round(profit),
        margin: parseFloat(margin.toFixed(2)),
        created_at: new Date(base - (10 - j * 2) * day).toISOString(),
        products: { id: pid, name: p.name },
      });
      idx++;
    }
  });

  return calcs;
}
