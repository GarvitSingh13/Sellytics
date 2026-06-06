import type { Calculation, Product } from '@/types';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ShopifyStore {
  name: string;
  url: string;
  currency: string;
  connectedAt: string;
}

export interface ShopifyConnection {
  store: ShopifyStore;
  products: Product[];
  calculations: Calculation[];
}

export type ConnectResult =
  | { ok: true; data: ShopifyConnection }
  | { ok: false; error: string };

// ─── URL Validator ────────────────────────────────────────────────────────────

function extractStoreName(input: string): string | null {
  const cleaned = input.trim().toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/\/$/, '');
  // Accept: mystore.myshopify.com OR mystore OR mystore.com
  const match = cleaned.match(/^([a-z0-9-]+)(\.myshopify\.com|\.com)?$/);
  if (!match) return null;
  return match[1];
}

// ─── Mock Data Generator ──────────────────────────────────────────────────────

function generateMockConnection(storeName: string, storeUrl: string): ShopifyConnection {
  const base = Date.now();
  const day = 86_400_000;
  const displayName = storeName.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

  // ── Products ──
  const productDefs = [
    { id: 's1', name: `${displayName} — Bestseller Bundle`,  category: 'Electronics',          cost: 980,  price: 2999, fees: 240, ads: 380 },
    { id: 's2', name: `${displayName} — Premium Lifestyle`,  category: 'Home & Garden',        cost: 450,  price: 1599, fees: 130, ads: 220 },
    { id: 's3', name: `${displayName} — Daily Essential`,    category: 'Beauty & Personal Care', cost: 280, price: 899,  fees: 80,  ads: 150 },
    { id: 's4', name: `${displayName} — Sport Edition`,      category: 'Sports & Outdoors',    cost: 720,  price: 2199, fees: 175, ads: 310 },
    { id: 's5', name: `${displayName} — Starter Pack`,       category: 'Other',                cost: 160,  price: 649,  fees: 55,  ads: 95  },
  ];

  const products: Product[] = productDefs.map(p => ({
    id: p.id,
    user_id: 'shopify-import',
    name: p.name,
    category: p.category,
    created_at: new Date(base - 30 * day).toISOString(),
  }));

  // ── Calculations — 6 per product, over past 30 days with upward trend ──
  const calculations: Calculation[] = [];
  productDefs.forEach(p => {
    for (let i = 0; i < 6; i++) {
      const progress = i / 5; // 0 → 1 over time
      // Selling price rises slightly, ad cost falls — simulates scaling success
      const sp    = Math.round(p.price + progress * p.price * 0.08);
      const ac    = Math.round(p.ads  - progress * p.ads  * 0.12);
      const profit = sp - p.cost - p.fees - ac;
      const margin = (profit / sp) * 100;
      calculations.push({
        id:           `shopify-calc-${p.id}-${i}`,
        user_id:      'shopify-import',
        product_id:   p.id,
        cost_price:   p.cost,
        selling_price: sp,
        fees:         p.fees,
        ad_cost:      ac,
        profit:       Math.round(profit),
        margin:       parseFloat(margin.toFixed(2)),
        created_at:   new Date(base - (30 - i * 5) * day).toISOString(),
        products:     { id: p.id, name: p.name },
      });
    }
  });

  return {
    store: {
      name: displayName,
      url: storeUrl,
      currency: '₹',
      connectedAt: new Date().toISOString(),
    },
    products,
    calculations,
  };
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Simulates connecting a Shopify store.
 * Validates the URL format, then returns 30 days of mock order data.
 * Ready to be replaced with real Shopify OAuth + REST/GraphQL calls.
 */
export async function connectShopify(storeUrl: string): Promise<ConnectResult> {
  // Simulate a brief network round-trip
  await new Promise(r => setTimeout(r, 900));

  if (!storeUrl.trim()) {
    return { ok: false, error: 'Please enter your store URL.' };
  }

  const storeName = extractStoreName(storeUrl);
  if (!storeName) {
    return {
      ok: false,
      error: 'Invalid store URL. Try: mystore.myshopify.com or just mystore',
    };
  }

  // Simulate a rare random failure to exercise the fallback UI
  // (disabled in production — remove the comment to test)
  // if (Math.random() < 0.1) return { ok: false, error: 'Connection timed out. Please try again.' };

  return {
    ok: true,
    data: generateMockConnection(storeName, storeUrl.trim()),
  };
}
