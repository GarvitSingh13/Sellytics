import type { Calculation } from '@/types';
import type { ProductPerf } from '@/lib/analytics';
import { detectScalingSignals } from '@/lib/scalingSignals';

// ─── Types ────────────────────────────────────────────────────────────────────

export type ActionPriority = 'critical' | 'high' | 'medium';
export type ActionCategory = 'loss-prevention' | 'profit-increase' | 'scale' | 'optimise';

export interface ActionItem {
  id: string;
  title: string;
  reason: string;
  expectedOutcome: string;
  priority: ActionPriority;
  category: ActionCategory;
  /** Estimated ₹ impact per day — used for sorting (highest first) */
  impactValue: number;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const fCur = (v: number) => `₹${Math.round(Math.abs(v)).toLocaleString('en-IN')}`;
const fPct = (v: number) => `${v > 0 ? '+' : ''}${v.toFixed(1)}%`;

function normalizeDay(d: string | Date): number {
  const dt = new Date(d);
  dt.setHours(0, 0, 0, 0);
  return dt.getTime();
}

// ─── Action Engine ────────────────────────────────────────────────────────────

/**
 * Derives 3–5 prioritised daily actions from raw calculations + product perf data.
 * Each action has a title, reason, expected outcome, and an impactValue for sorting.
 * Pure function — no side-effects.
 */
export function generateDailyActions(
  calculations: Calculation[],
  productPerf: ProductPerf[]
): ActionItem[] {
  if (calculations.length === 0) return [];

  const actions: ActionItem[] = [];
  const todayMs = normalizeDay(Date.now());
  const yesterdayMs = todayMs - 86_400_000;

  // ── Sort calcs by time descending (most recent first) ────────────────────
  const sorted = [...calculations].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  // ── 1. LOSS PREVENTION — negative-profit products ────────────────────────
  const lossMakers = productPerf.filter(p => p.totalProfit < 0);
  for (const lp of lossMakers.slice(0, 2)) {
    const dailyLoss = Math.abs(lp.totalProfit / Math.max(lp.count, 1));
    actions.push({
      id: `loss-${lp.id}`,
      title: `Pause or reprice "${lp.name}"`,
      reason: `This product has generated a net loss of ${fCur(lp.totalProfit)} across ${lp.count} calculation${lp.count !== 1 ? 's' : ''} (avg ${fCur(dailyLoss)}/sale).`,
      expectedOutcome: `Stop bleeding ${fCur(dailyLoss)}/sale. Repricing to a 30% margin recovers ~${fCur(dailyLoss * 0.7)} per unit.`,
      priority: 'critical',
      category: 'loss-prevention',
      impactValue: Math.abs(lp.totalProfit),
    });
  }

  // ── 2. LOW MARGIN — profitable but margin < 25% ──────────────────────────
  const lowMarginProducts = productPerf.filter(
    p => p.totalProfit > 0 && p.avgMargin < 25
  );
  for (const lm of lowMarginProducts.slice(0, 1)) {
    const TARGET = 0.35;
    // Pick the most recent calc for this product to get cost breakdown
    const refCalc = sorted.find(c => c.product_id === lm.id);
    let priceActionText = `Increase selling price or reduce ad spend by 10–15%`;
    if (refCalc) {
      const baseCosts = refCalc.cost_price + refCalc.fees + refCalc.ad_cost;
      const targetPrice = baseCosts / (1 - TARGET);
      const priceDelta = targetPrice - refCalc.selling_price;
      if (priceDelta > 0) {
        priceActionText = `Raise selling price by ${fCur(priceDelta)} → ${fCur(targetPrice)}`;
      }
    }
    const potentialGain = (lm.totalProfit / lm.count) * (0.35 / Math.max(lm.avgMargin / 100, 0.01) - 1);
    actions.push({
      id: `low-margin-${lm.id}`,
      title: `Improve margin on "${lm.name}"`,
      reason: `Margin is only ${lm.avgMargin.toFixed(1)}% — well below the 35% target. Most of your revenue is being consumed by costs.`,
      expectedOutcome: `${priceActionText} — projected margin lift to 35% adds ~${fCur(potentialGain)}/sale.`,
      priority: 'high',
      category: 'optimise',
      impactValue: potentialGain * lm.count,
    });
  }

  // ── 3. SCALE SIGNAL — powered by detectScalingSignals engine (Phase 5) ───
  const scalingSignals = detectScalingSignals(calculations);
  if (scalingSignals.length > 0) {
    const top = scalingSignals[0];
    const trendLabel = top.trend === 'strong_up' ? 'strong upward' : 'upward';
    actions.push({
      id: `scale-${top.productId}`,
      title: `Scale ad spend on "${top.productName}" 🚀`,
      reason: `${top.avgMargin.toFixed(1)}% margin with a ${trendLabel} profit trend (scaling score ${top.scalingScore}/100) and ${fCur(top.totalProfit)} total profit — a validated winner.`,
      expectedOutcome: `Increase ad budget by ${top.suggestedAdIncreasePct}% (+${fCur(top.suggestedAdIncreaseAmount)}/day) — estimated additional profit: +${fCur(top.estimatedDailyGain)}/day (3:1 ROAS).`,
      priority: 'high',
      category: 'scale',
      impactValue: top.estimatedDailyGain,
    });
  }

  // ── 4. UNTAPPED OPPORTUNITY — high margin but very low activity ───────────
  const untapped = productPerf.filter(
    p => p.avgMargin > 50 && p.totalProfit > 0 && p.count < 3
  );
  for (const ut of untapped.slice(0, 1)) {
    const firstWeekEstimate = (ut.totalProfit / ut.count) * 5;
    actions.push({
      id: `untapped-${ut.id}`,
      title: `Test and validate "${ut.name}" at scale`,
      reason: `Exceptional ${ut.avgMargin.toFixed(1)}% margin but only ${ut.count} calculation${ut.count !== 1 ? 's' : ''} — not enough data to confirm product-market fit.`,
      expectedOutcome: `Run 3–5 more test orders and set a ${fCur(200)}/day test ad budget. Estimated first-week profit if validated: ${fCur(firstWeekEstimate)}.`,
      priority: 'medium',
      category: 'profit-increase',
      impactValue: firstWeekEstimate,
    });
  }

  // ── 5. DAY-OVER-DAY DROP ALERT ────────────────────────────────────────────
  const todayProfit = sorted
    .filter(c => normalizeDay(c.created_at) === todayMs)
    .reduce((s, c) => s + (c.profit ?? 0), 0);
  const yesterdayProfit = sorted
    .filter(c => normalizeDay(c.created_at) === yesterdayMs)
    .reduce((s, c) => s + (c.profit ?? 0), 0);

  if (yesterdayProfit > 0 && todayProfit < yesterdayProfit * 0.6) {
    const dropAmount = yesterdayProfit - todayProfit;
    const dropPct = (dropAmount / yesterdayProfit) * 100;
    actions.push({
      id: 'dod-drop',
      title: 'Investigate today\'s profit drop',
      reason: `Today's profit (${fCur(todayProfit)}) is ${fPct(-dropPct)} vs yesterday (${fCur(yesterdayProfit)}), a ${fCur(dropAmount)} shortfall.`,
      expectedOutcome: `Review ad spend changes, pricing edits, or cost increases made since yesterday. Reverting any changes could recover ${fCur(dropAmount)} daily.`,
      priority: 'critical',
      category: 'loss-prevention',
      impactValue: dropAmount,
    });
  }

  // ── Deduplicate by id, sort by impactValue descending, cap at 5 ──────────
  const seen = new Set<string>();
  const deduped = actions.filter(a => {
    if (seen.has(a.id)) return false;
    seen.add(a.id);
    return true;
  });

  return deduped.sort((a, b) => b.impactValue - a.impactValue).slice(0, 5);
}
