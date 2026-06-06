import type { Calculation } from '@/types';
import { detectLosses } from '@/lib/lossDetection';
import { detectScalingSignals } from '@/lib/scalingSignals';

// ─── Types ────────────────────────────────────────────────────────────────────

export type InsightSeverity = 'success' | 'warning' | 'danger' | 'info';

export interface Insight {
  id: string;
  title: string;
  description: string;
  severity: InsightSeverity;
  priority: number; // Higher is more important
}

function normalizeDate(d: string | Date) {
  const date = new Date(d);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

const fCur = (v: number) => `₹${Math.round(v).toLocaleString('en-IN')}`;
const fPct = (v: number) => `${v > 0 ? '+' : ''}${v.toFixed(1)}%`;

// Returns a suggested daily ad spend increase given current margin & profit
function suggestAdSpendIncrease(avgMargin: number, avgDailyProfit: number): number {
  // Conservative: suggest 10% of current daily profit as additional ad investment
  // when margin is healthy (>35%), capped at ₹2000 to stay credible
  if (avgMargin < 35 || avgDailyProfit <= 0) return 0;
  return Math.min(Math.round(avgDailyProfit * 0.10 / 50) * 50, 2000); // round to nearest ₹50
}

// Estimates profit uplift % if ad spend is increased by adIncrease
// Assumes a conservative 3:1 ROAS on the incremental spend
function estimateProfitUplift(adIncrease: number, currentDailyProfit: number): number {
  if (currentDailyProfit <= 0) return 0;
  const incrementalProfit = adIncrease * 2; // conservative 3:1 ROAS → net gain = adIncrease * (3-1)
  return (incrementalProfit / currentDailyProfit) * 100;
}

// ─── Core Intelligence Engine  ──────────────────────────────────────────

export function generateInsights(calculations: Calculation[]): Insight[] {
  if (calculations.length === 0) return [];

  const rawInsights: Insight[] = [];
  
  // Sort temporally
  const sorted = [...calculations].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
  const totalCalcs = sorted.length;
  
  // Global Averages
  const avgMargin = sorted.reduce((sum, c) => sum + (c.margin ?? 0), 0) / totalCalcs;

  // ── 1. TREND ANALYSIS (Priority 30) & RISK DETECTION (Priority 50) ──
  const dateGroups: Record<number, number> = {};
  sorted.forEach(c => {
    const d = normalizeDate(c.created_at);
    dateGroups[d] = (dateGroups[d] || 0) + (c.profit ?? 0);
  });

  const uniqueDays = Object.keys(dateGroups).map(Number).sort((a, b) => b - a); // Descending (most recent first)
  
  if (uniqueDays.length >= 2) {
    // Trend Analysis (Last 3 days vs Previous 3 days of activity)
    const recent3Days = uniqueDays.slice(0, 3);
    const prev3Days = uniqueDays.slice(3, 6); // Can be empty or partial

    const recentProfit = recent3Days.reduce((sum, day) => sum + dateGroups[day], 0);
    const prevProfit = prev3Days.reduce((sum, day) => sum + dateGroups[day], 0);

    if (prevProfit > 0) {
      const diffRatio = (recentProfit - prevProfit) / prevProfit;
      const diffPct = (diffRatio * 100).toFixed(0);
      const recentDailyAvg = recentProfit / Math.max(recent3Days.length, 1);

      if (diffRatio > 0.05) {
        const adSuggestion = suggestAdSpendIncrease(avgMargin, recentDailyAvg);
        const uplift = adSuggestion > 0 ? estimateProfitUplift(adSuggestion, recentDailyAvg) : 0;
        const actionText = adSuggestion > 0
          ? ` Capitalise now — increase ad spend by ${fCur(adSuggestion)}/day for an estimated ${fPct(uplift)} additional profit.`
          : ' Maintain current strategy and monitor daily.';
        rawInsights.push({
          id: 'trend-up', title: 'Profit momentum trending upward 📈',
          description: `Your last 3 active days earned ${fPct(+diffPct)} more (${fCur(recentProfit)}) than the prior window (${fCur(prevProfit)}).${actionText}`,
          severity: 'success', priority: 30
        });
      } else if (diffRatio < -0.05) {
        const lossPer3Days = prevProfit - recentProfit;
        rawInsights.push({
          id: 'trend-down', title: 'Profit momentum declining 📉',
          description: `You have lost ${fCur(lossPer3Days)} vs the prior 3-day window (${fPct(+diffPct)} drop). Likely cause: rising ad costs or falling conversion. Action: audit your highest-spend products and reduce ad budgets by 15–20% until trend stabilises.`,
          severity: 'warning', priority: 30
        });
      }
    }

    // Risk Detection (Day over Day Drop > 40%)
    const todayMillis = uniqueDays[0];
    const yesterdayMillis = uniqueDays[1];
    
    // Only fire if yesterday was good and today collapsed
    if (dateGroups[yesterdayMillis] > 0 && dateGroups[todayMillis] < (dateGroups[yesterdayMillis] * 0.6)) {
      const dropAmount = dateGroups[yesterdayMillis] - dateGroups[todayMillis];
      const dropPct = ((dropAmount / dateGroups[yesterdayMillis]) * 100).toFixed(0);
      rawInsights.push({
        id: 'critical-risk', title: 'Warning: Significant Profit Drop ⚠️',
        description: `Today's profit (${fCur(dateGroups[todayMillis])}) is ${dropPct}% lower than yesterday (${fCur(dateGroups[yesterdayMillis])}), a loss of ${fCur(dropAmount)}. Immediate action: pause or reduce ad spend on underperforming products and verify no pricing errors were made today.`,
        severity: 'danger', priority: 50
      });
    }
  }

  // ── 2. PRODUCT ANALYSIS: BEST (20) & OPPORTUNITY (45) ──
  const productRollup: Record<string, { name: string, totalProfit: number, calcs: Calculation[] }> = {};
  sorted.forEach(c => {
    const pid = c.product_id || 'unlinked';
    const pname = c.products?.name ?? 'Uncataloged Item';
    
    if (!productRollup[pid]) productRollup[pid] = { name: pname, totalProfit: 0, calcs: [] };
    productRollup[pid].totalProfit += (c.profit ?? 0);
    productRollup[pid].calcs.push(c);
  });

  const productKeys = Object.keys(productRollup).filter(k => k !== 'unlinked');
  
  if (productKeys.length > 0) {
    let bestProduct = productRollup[productKeys[0]];
    let totalPortfolioProfit = 0;
    
    Object.values(productRollup).forEach(p => {
      totalPortfolioProfit += p.totalProfit;
      if (p.totalProfit > bestProduct.totalProfit) bestProduct = p;
    });

    if (bestProduct.totalProfit > 0 && totalPortfolioProfit > 0) {
      const contribution = (bestProduct.totalProfit / totalPortfolioProfit) * 100;
      const bestCalcs = bestProduct.calcs;
      const bestAvgMargin = bestCalcs.reduce((s, c) => s + c.margin, 0) / bestCalcs.length;
      const avgDailyProfitBest = bestProduct.totalProfit / Math.max(bestCalcs.length, 1);
      const adSuggestion = suggestAdSpendIncrease(bestAvgMargin, avgDailyProfitBest);
      const uplift = adSuggestion > 0 ? estimateProfitUplift(adSuggestion, avgDailyProfitBest) : 0;
      const scaleAction = adSuggestion > 0
        ? ` Scale it: increase ad spend by ${fCur(adSuggestion)}/day — projected profit uplift of ${fPct(uplift)}.`
        : ' Keep optimising its cost structure to protect the margin.';
      rawInsights.push({
        id: 'best-product', title: 'Best Performer Identified 🏆',
        description: `${bestProduct.name} drives ${contribution.toFixed(0)}% of total portfolio profit (${fCur(bestProduct.totalProfit)}) at a ${bestAvgMargin.toFixed(1)}% average margin.${scaleAction}`,
        severity: 'success', priority: 20
      });
    }

    // Opportunity Detection (Margin > 50% but low volume)
    let opportunityFound = false;
    for (const key of productKeys) {
      if (opportunityFound) break;
      const pData = productRollup[key];
      const pAvgMargin = pData.calcs.reduce((s, c) => s + c.margin, 0) / pData.calcs.length;
      
      const dynamicHighMargin = Math.max(avgMargin + 10, 50); // Usually > 50%
      if (pAvgMargin > dynamicHighMargin && pData.calcs.length <= Math.max(2, totalCalcs * 0.1)) {
        const extraRevIfScaled = pData.calcs[0]?.profit ?? 0;
        rawInsights.push({
          id: 'opportunity', title: 'Untapped Opportunity 💡',
          description: `${pData.name} has a ${pAvgMargin.toFixed(1)}% margin (${(pAvgMargin - avgMargin).toFixed(0)}pts above your average) but only ${pData.calcs.length} calculation${pData.calcs.length !== 1 ? 's' : ''}. Run 3–5 more tests and increase ad spend by ₹200–₹500/day to validate scale potential — estimated first-week profit gain: ${fCur(extraRevIfScaled * 3)}.`,
          severity: 'info', priority: 45
        });
        opportunityFound = true;
      }
    }
  }

  // ── 3. MARGIN ANALYSIS (40) & ACTIONABLE RECS (48) ──
  let marginAlertFired = false;
  let actionFired = false;

  for (const c of sorted.slice().reverse()) {
    // If we already fired both types, we can stop evaluating old calculations
    if (marginAlertFired && actionFired) break;

    // Trigger if ANY product margin < 30%
    if (c.margin < 30 && c.profit > 0) {
      
      if (!marginAlertFired) {
        const currentMargin = c.margin.toFixed(1);
        const costBreakdown = c.cost_price + c.fees + c.ad_cost;
        const adPct = costBreakdown > 0 ? ((c.ad_cost / costBreakdown) * 100).toFixed(0) : '?';
        rawInsights.push({
          id: 'low-margin-alert', title: 'Low Margins Detected ⚠️',
          description: `${c.products?.name ?? 'A recent item'} is running at only ${currentMargin}% margin. Ad spend is ${adPct}% of total costs (${fCur(c.ad_cost)}). To improve: either cut ad spend by 10–15% or renegotiate cost price — each ₹100 saved on cost adds ~${fCur(100 / (1 - c.margin / 100))} to effective revenue.`,
          severity: 'warning', priority: 40
        });
        marginAlertFired = true;
      }

      if (!actionFired) {
        // Actionable: calculate exact required price for a target 40% margin
        const TARGET_MARGIN = 0.40;
        const baseCosts = c.cost_price + c.fees + c.ad_cost;
        const requiredPrice = baseCosts / (1 - TARGET_MARGIN);
        const increaseAmount = requiredPrice - c.selling_price;
        const profitAtTarget = requiredPrice * TARGET_MARGIN;
        
        // Only suggest if the math makes sense (i.e. they actually need to bump price)
        if (increaseAmount > 0) {
          rawInsights.push({
            id: 'action-price', title: 'Actionable Price Fix 💡',
            description: `Raise ${c.products?.name ?? 'this product'}'s price by ${fCur(increaseAmount)} → new price ${fCur(requiredPrice)}. This brings margin to 40% and net profit to ${fCur(profitAtTarget)} per unit — a ${fPct(((profitAtTarget - c.profit) / Math.max(c.profit, 1)) * 100)} improvement on current profit (${fCur(c.profit)}).`,
            severity: 'info', priority: 48
          });
          actionFired = true;
        }
      }
    }
  }

  // ── 4. LOSS DETECTION — fed from detectLosses engine (Phase 4) ───────────
  const lossAlerts = detectLosses(calculations);

  // Surface the top 2 most critical losses as insights
  lossAlerts.slice(0, 2).forEach((alert, idx) => {
    const isStructural =
      alert.type === 'below_breakeven' || alert.type === 'repeated_loss';

    rawInsights.push({
      // Unique per alert type + product so deduplication works correctly
      id: `loss-${alert.type}-${alert.productId ?? 'unlinked'}-${idx}`,
      title: isStructural
        ? `Structural Loss Detected 🚨`
        : alert.type === 'high_ad_low_return'
        ? `High Ad Spend, Low Return ⚠️`
        : `You\'re Losing Money on "${alert.productName}" 🛑`,
      description: `${alert.detail} Fix: ${alert.fix}`,
      severity: isStructural ? 'danger' : 'warning',
      // Priority 52–55 — intentionally above existing 50 (critical-risk)
      // so loss insights always appear in the top 5
      priority: isStructural ? 55 : 52,
    });
  });

  // ── 5. SCALING SIGNALS — fed from detectScalingSignals engine (Phase 5) ──
  const scalingSignals = detectScalingSignals(calculations);

  if (scalingSignals.length > 0) {
    const top = scalingSignals[0];
    const trendLabel = top.trend === 'strong_up' ? 'strong upward' : 'upward';
    rawInsights.push({
      id: `scale-signal-${top.productId}`,
      title: `High Potential Product — Scale Now 🚀`,
      description: `${top.productName} has a ${top.avgMargin.toFixed(1)}% margin with a ${trendLabel} trend (score ${top.scalingScore}/100). Increase ad spend by ${top.suggestedAdIncreasePct}% (+${fCur(top.suggestedAdIncreaseAmount)}/day) to capture more market share — estimated gain: +${fCur(top.estimatedDailyGain)}/day.`,
      severity: 'success',
      // Priority 47 — below loss alerts (52–55) but above opportunity (45)
      priority: 47,
    });
  }

  // ── Deduplication & Sorting ──
  const dedupedMap: Record<string, Insight> = {};
  rawInsights.forEach(insight => {
    if (!dedupedMap[insight.id] || dedupedMap[insight.id].priority < insight.priority) {
      dedupedMap[insight.id] = insight;
    }
  });

  // Enforce Priority Sorting correctly
  const finalized = Object.values(dedupedMap).sort((a, b) => b.priority - a.priority);

  // Return top 5 highest priority insights (raised from 4 to accommodate loss alerts)
  return finalized.slice(0, 5);
}
