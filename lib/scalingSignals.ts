import type { Calculation } from '@/types';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ScalingSignal {
  productId: string;
  productName: string;
  avgMargin: number;
  totalProfit: number;
  /** 0–100 composite scaling readiness score */
  scalingScore: number;
  /** Trend direction based on recent vs earlier calcs */
  trend: 'strong_up' | 'up' | 'stable';
  /** Calculated % to increase ad spend */
  suggestedAdIncreasePct: number;
  /** Absolute ₹ suggested ad increase per day */
  suggestedAdIncreaseAmount: number;
  /** Estimated additional profit per day at suggested increase */
  estimatedDailyGain: number;
  /** Human-readable signal summary */
  summary: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const fCur = (v: number) => `₹${Math.round(v).toLocaleString('en-IN')}`;
const clamp = (v: number, min = 0, max = 100) => Math.min(max, Math.max(min, v));

// ─── Scaling Signal Engine ────────────────────────────────────────────────────

/**
 * Identifies products that are ready to scale based on:
 *   1. High margin (>= 35%)
 *   2. Positive overall profit
 *   3. An upward trend in margin/profit across recent calculations
 *
 * Returns signals sorted by scalingScore descending.
 * Pure function — no side-effects.
 */
export function detectScalingSignals(calculations: Calculation[]): ScalingSignal[] {
  if (!calculations.length) return [];

  // ── Group by product ───────────────────────────────────────────────────────
  const groups: Record<string, { name: string; calcs: Calculation[] }> = {};
  for (const c of calculations) {
    if (!c.product_id) continue; // skip unlinked
    const name = c.products?.name ?? 'Unknown';
    if (!groups[c.product_id]) groups[c.product_id] = { name, calcs: [] };
    groups[c.product_id].calcs.push(c);
  }

  const signals: ScalingSignal[] = [];

  for (const [pid, { name, calcs }] of Object.entries(groups)) {
    // Need at least 2 calculations to assess trend
    if (calcs.length < 2) continue;

    // Sort chronologically
    const sorted = [...calcs].sort(
      (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );

    const totalProfit = sorted.reduce((s, c) => s + (c.profit ?? 0), 0);

    // Skip loss-making products — they need fixing, not scaling
    if (totalProfit <= 0) continue;

    const avgMargin = sorted.reduce((s, c) => s + (c.margin ?? 0), 0) / sorted.length;

    // Minimum margin gate: must be >= 35% to qualify for scaling
    if (avgMargin < 35) continue;

    const avgAdCost   = sorted.reduce((s, c) => s + (c.ad_cost ?? 0), 0) / sorted.length;
    const avgSellPrice = sorted.reduce((s, c) => s + (c.selling_price ?? 0), 0) / sorted.length;

    // ── Trend: compare recent half vs older half ───────────────────────────
    const mid = Math.floor(sorted.length / 2);
    const older  = sorted.slice(0, mid);
    const recent = sorted.slice(mid);

    const olderAvgMargin  = older.reduce((s, c) => s + (c.margin ?? 0), 0) / older.length;
    const recentAvgMargin = recent.reduce((s, c) => s + (c.margin ?? 0), 0) / recent.length;
    const olderAvgProfit  = older.reduce((s, c) => s + (c.profit ?? 0), 0) / older.length;
    const recentAvgProfit = recent.reduce((s, c) => s + (c.profit ?? 0), 0) / recent.length;

    const marginTrendRatio = olderAvgMargin > 0
      ? (recentAvgMargin - olderAvgMargin) / olderAvgMargin
      : 0;
    const profitTrendRatio = olderAvgProfit > 0
      ? (recentAvgProfit - olderAvgProfit) / olderAvgProfit
      : 0;

    let trend: ScalingSignal['trend'] = 'stable';
    if (marginTrendRatio > 0.08 || profitTrendRatio > 0.10) {
      trend = 'strong_up';
    } else if (marginTrendRatio > 0.02 || profitTrendRatio > 0.03) {
      trend = 'up';
    }
    // If trending down, skip — not ready to scale
    if (marginTrendRatio < -0.05 && profitTrendRatio < -0.05) continue;

    // ── Composite scaling score (0–100) ───────────────────────────────────
    const marginScore  = clamp((avgMargin / 60) * 100);       // 60% = perfect
    const profitScore  = clamp((totalProfit / 10000) * 100);  // ₹10k = max
    const trendScore   = trend === 'strong_up' ? 100 : trend === 'up' ? 65 : 40;
    const activityScore = clamp((sorted.length / 10) * 100);  // 10 calcs = max

    const scalingScore = Math.round(
      (marginScore  * 0.35) +
      (profitScore  * 0.30) +
      (trendScore   * 0.25) +
      (activityScore * 0.10)
    );

    // Only emit signals for products that score >= 40
    if (scalingScore < 40) continue;

    // ── Ad spend recommendation ───────────────────────────────────────────
    // Base: 10% increase for 'up', 20% for 'strong_up', capped at ₹2000/day
    const basePct = trend === 'strong_up' ? 20 : 10;
    // Adjust: higher margin = more aggressive recommendation
    const marginBonus = avgMargin >= 55 ? 5 : avgMargin >= 45 ? 2 : 0;
    const suggestedAdIncreasePct = basePct + marginBonus;

    const suggestedAdIncreaseAmount = Math.min(
      Math.round((avgAdCost * suggestedAdIncreasePct / 100) / 50) * 50, // round to ₹50
      2000
    );

    // Estimated gain: incremental ad × 2 (conservative 3:1 ROAS net)
    const estimatedDailyGain = Math.max(suggestedAdIncreaseAmount * 2, avgSellPrice * 0.05);

    // ── Summary ───────────────────────────────────────────────────────────
    const trendLabel = trend === 'strong_up' ? 'strong upward' : 'upward';
    const summary = `${name} has a ${avgMargin.toFixed(1)}% margin with a ${trendLabel} trend. Increase ad spend by ${suggestedAdIncreasePct}% (+${fCur(suggestedAdIncreaseAmount)}/day) — estimated additional profit: ${fCur(estimatedDailyGain)}/day.`;

    signals.push({
      productId: pid,
      productName: name,
      avgMargin,
      totalProfit,
      scalingScore,
      trend,
      suggestedAdIncreasePct,
      suggestedAdIncreaseAmount,
      estimatedDailyGain,
      summary,
    });
  }

  // Sort by scaling score descending
  return signals.sort((a, b) => b.scalingScore - a.scalingScore);
}
