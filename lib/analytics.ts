import type { Calculation, Product } from '@/types';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ProductPerf {
  id: string;
  name: string;
  totalProfit: number;
  count: number;
  avgMargin: number;
  performanceLabel?: 'High Performer' | 'Average' | 'Loss Maker';
  opportunityScore?: number;
}

export interface TrendPoint {
  date: string;
  profit: number;
}

export interface CategoryPoint {
  name: string;
  value: number;
}

// ─── Phase 1: Daily Retention (Normalized) ────────────────────────────────────

/** Returns a date normalized to 00:00:00.000 in the local timezone for accurate day-boundaries. */
function getNormalizedLocalStartOfDay(dateSource: string | Date | number): number {
  const d = new Date(dateSource);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export interface DailyRetention {
  profitToday: number;
  countToday: number;
  bestProductToday: string | null;
}

export function computeDailyRetentionMetrics(calculations: Calculation[]): DailyRetention {
  if (!calculations.length) return { profitToday: 0, countToday: 0, bestProductToday: null };

  const todayNormalized = getNormalizedLocalStartOfDay(Date.now());
  
  const todayCalcs = calculations.filter(c => 
    getNormalizedLocalStartOfDay(c.created_at) === todayNormalized
  );

  const profitToday = todayCalcs.reduce((sum, c) => sum + (c.profit ?? 0), 0);
  
  // Find highest profit product from today
  let bestName: string | null = null;
  let maxP = -Infinity;
  todayCalcs.forEach(c => {
    if ((c.profit ?? 0) > maxP) {
      maxP = c.profit ?? 0;
      bestName = c.products?.name ?? null;
    }
  });

  return { profitToday, countToday: todayCalcs.length, bestProductToday: bestName };
}

export function computeQuickInsight(calculations: Calculation[]): string {
  if (calculations.length < 2) return "Start running calculations to unlock daily insights.";

  const todayNormalized = getNormalizedLocalStartOfDay(Date.now());
  const yesterdayNormalized = todayNormalized - 86400000;

  const todayProfit = calculations
    .filter(c => getNormalizedLocalStartOfDay(c.created_at) === todayNormalized)
    .reduce((sum, c) => sum + (c.profit ?? 0), 0);
    
  const yesterdayProfit = calculations
    .filter(c => getNormalizedLocalStartOfDay(c.created_at) === yesterdayNormalized)
    .reduce((sum, c) => sum + (c.profit ?? 0), 0);

  if (todayProfit > yesterdayProfit && yesterdayProfit > 0) {
    const diff = todayProfit - yesterdayProfit;
    return `🔥 You've made ₹${diff.toLocaleString()} more profit today than yesterday!`;
  }
  
  if (todayProfit < yesterdayProfit && todayProfit > 0) {
    return `Your profits dropped slightly compared to yesterday. Keep optimizing!`;
  }

  if (todayProfit < 0) {
    return `⚠️ Today is running at a net loss. Consider reviewing your top ad expenditures.`;
  }
  
  if (todayProfit > 0) {
     return `✅ You're currently profitable for the day. Great work!`;
  }

  return "Review your overall profit timelines to find growth vectors.";
}

// ─── Phase 5 & 6: Core analytics (pure functions, zero side-effects) ─────────
// Extracted here so they can be reused by: dashboard, CSV export, AI insights,
// Shopify / Amazon adapters, and any future multi-store aggregations.

export function computeTotalProfit(calculations: Calculation[]): number {
  return calculations.reduce((sum, c) => sum + (c.profit ?? 0), 0);
}

export function computeAvgMargin(calculations: Calculation[]): number {
  if (!calculations.length) return 0;
  return calculations.reduce((sum, c) => sum + (c.margin ?? 0), 0) / calculations.length;
}

/** Calculates an 0–100 Opportunity Score for a single ProductPerf record.
 *  Weights: Margin 40% | Profit 30% | Trend (via activity proxy) 20% | Low-activity bonus 10%
 */
export function calculateOpportunityScore(
  product: ProductPerf,
  globalMaxProfit: number
): number {
  if (!product.count) return 0;

  const clamp = (v: number) => Math.min(100, Math.max(0, v));

  // Margin component — targets 40% margin as ceiling
  const marginScore = clamp((product.avgMargin / 40) * 100);

  // Profit component — relative to global max (fallback to 1000)
  const safeMax = globalMaxProfit > 0 ? globalMaxProfit : 1000;
  const profitScore = product.totalProfit < 0
    ? 0 // heavy penalty for losses
    : clamp((product.totalProfit / safeMax) * 100);

  // Trend proxy — more activity signals positive momentum (scale 0–15 calcs)
  const trendScore = clamp((product.count / 15) * 100);

  // Activity inverse bonus — low count on profitable product = untapped
  const activityBonus = product.totalProfit > 0 && product.count < 4
    ? clamp(100 - (product.count / 4) * 100)
    : 0;

  const raw =
    (marginScore * 0.4) +
    (profitScore * 0.3) +
    (trendScore * 0.2) +
    (activityBonus * 0.1);

  return Math.round(clamp(raw));
}

export function computeProductPerformance(calculations: Calculation[]): ProductPerf[] {
  const map: Record<string, ProductPerf> = {};

  calculations.forEach((c) => {
    if (!c.product_id) return;
    const name =
      (c.products as { id: string; name: string } | null)?.name ?? 'Unknown';

    if (!map[c.product_id]) {
      map[c.product_id] = {
        id: c.product_id,
        name,
        totalProfit: 0,
        count: 0,
        avgMargin: 0,
      };
    }
    map[c.product_id].totalProfit += c.profit ?? 0;
    map[c.product_id].count += 1;
    map[c.product_id].avgMargin += c.margin ?? 0;
  });

  const allValues = Object.values(map);
  const globalMaxProfit = allValues.reduce(
    (m, v) => Math.max(m, v.totalProfit),
    0
  );

  return allValues
    .map((v) => {
      const margin = v.count > 0 ? v.avgMargin / v.count : 0;
      let label: 'High Performer' | 'Average' | 'Loss Maker' = 'Average';
      
      if (v.totalProfit < 0) {
        label = 'Loss Maker';
      } else if (v.totalProfit > 1000 && margin >= 20) {
        label = 'High Performer';
      }

      const perf: ProductPerf = { ...v, avgMargin: margin, performanceLabel: label };
      perf.opportunityScore = calculateOpportunityScore(perf, globalMaxProfit);
      return perf;
    })
    .sort((a, b) => b.totalProfit - a.totalProfit);
}

/** Returns daily profit totals for the line chart (chronological order). */
export function computeProfitTrend(calculations: Calculation[]): TrendPoint[] {
  const map: Record<string, number> = {};
  [...calculations]
    .reverse()
    .forEach((c) => {
      const day = new Date(c.created_at).toLocaleDateString('en-IN', {
        month: 'short',
        day: 'numeric',
      });
      map[day] = (map[day] ?? 0) + (c.profit ?? 0);
    });
  return Object.entries(map).map(([date, profit]) => ({ date, profit }));
}

/** Returns category counts for the pie chart. */
export function computeCategoryDistribution(products: Product[]): CategoryPoint[] {
  const map: Record<string, number> = {};
  products.forEach((p) => {
    const cat = p.category ?? 'Uncategorized';
    map[cat] = (map[cat] ?? 0) + 1;
  });
  return Object.entries(map)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}
