import type { Calculation } from '@/types';

// ─── Types ────────────────────────────────────────────────────────────────────

export type IntelligenceType = 'scale' | 'optimize' | 'stop' | 'explore';
export type IntelligenceImpact = 'high' | 'medium' | 'low';

export interface Recommendation {
  type: IntelligenceType;
  message: string;
  impact: IntelligenceImpact;
}

export interface ScoreBreakdown {
  margin: number;
  profit: number;
  trend: number;
  activity: number;
}

export interface ProductIntelligence {
  productId: string;
  productName: string;
  score: number;
  breakdown: ScoreBreakdown;
  confidence: number;
  label: 'High Potential' | 'Stable' | 'Risky' | 'Opportunity';
  recommendation: Recommendation;
  status: 'up' | 'down' | 'neutral';
  scoreChange: number; // For the "+5%" indicator
}

// ─── Utilities ──────────────────────────────────────────────────────────────

const normalize = (val: number, max: number) => Math.min(100, Math.max(0, (val / max) * 100));

// ─── Intelligence Engine ────────────────────────────────────────────────────

export function computeProductIntelligence(calculations: Calculation[]): ProductIntelligence[] {
  if (!calculations.length) return [];

  // Group by product
  const productGroups: Record<string, { name: string, calcs: Calculation[] }> = {};
  calculations.forEach(c => {
    const pid = c.product_id || 'unlinked';
    const pname = c.products?.name ?? 'Unknown Item';
    if (!productGroups[pid]) productGroups[pid] = { name: pname, calcs: [] };
    productGroups[pid].calcs.push(c);
  });

  const productKeys = Object.keys(productGroups).filter(k => k !== 'unlinked');
  
  // Find global max profit to normalize profitScore
  let globalMaxProfit = 0;
  productKeys.forEach(k => {
    const totalP = productGroups[k].calcs.reduce((s, c) => s + (c.profit ?? 0), 0);
    if (totalP > globalMaxProfit) globalMaxProfit = totalP;
  });
  if (globalMaxProfit === 0) globalMaxProfit = 1000; // fallback

  const results: ProductIntelligence[] = productKeys.map(pid => {
    const { name, calcs } = productGroups[pid];
    const sortedCalcs = [...calcs].sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    const count = sortedCalcs.length;
    
    // 1. Margin Score (avg margin, targets 40%)
    const avgMargin = sortedCalcs.reduce((s, c) => s + (c.margin ?? 0), 0) / count;
    const marginScore = normalize(avgMargin, 40);

    // 2. Profit Score (relative to global max)
    const totalProfit = sortedCalcs.reduce((s, c) => s + (c.profit ?? 0), 0);
    const profitScore = normalize(totalProfit, globalMaxProfit);

    // 3. Trend Score (Recent vs Old)
    let trendScore = 50; // default stable
    let status: 'up' | 'down' | 'neutral' = 'neutral';
    let scoreChange = 0;

    if (count >= 2) {
      const mid = Math.floor(count / 2);
      const recent = sortedCalcs.slice(mid);
      const old = sortedCalcs.slice(0, mid);
      
      const recentAvg = recent.reduce((s, c) => s + (c.margin ?? 0), 0) / recent.length;
      const oldAvg = old.reduce((s, c) => s + (c.margin ?? 0), 0) / old.length;
      
      if (recentAvg > oldAvg * 1.05) {
        trendScore = 100;
        status = 'up';
      } else if (recentAvg < oldAvg * 0.95) {
        trendScore = 20;
        status = 'down';
      }
      
      scoreChange = oldAvg !== 0 ? ((recentAvg - oldAvg) / oldAvg) * 100 : 0;
    }

    // 4. Activity Score (Scale 0-15 calcs)
    const activityScore = normalize(count, 15);

    // Final Weighted Score
    const weightedScore = Math.round(
      (marginScore * 0.4) + 
      (profitScore * 0.3) + 
      (trendScore * 0.2) + 
      (activityScore * 0.1)
    );

    // Confidence
    const confidence = normalize(count, 10);

    // Labeling & Recommendation
    let label: ProductIntelligence['label'] = 'Stable';
    let recommendation: Recommendation = {
      type: 'optimize',
      message: 'Maintain current performance and look for small cost optimizations.',
      impact: 'low'
    };

    if (weightedScore >= 75) {
      label = 'High Potential';
      recommendation = {
        type: 'scale',
        message: 'High performance detected. Increase ad spend to capture more market share.',
        impact: 'high'
      };
    } else if (weightedScore < 45) {
      label = 'Risky';
      recommendation = {
        type: 'stop',
        message: 'Performance is lagging. Review product costs or consider pivoting.',
        impact: 'high'
      };
    }

    // Opportunity Override: High margin + Low activity + Positive Profit
    if (avgMargin > 50 && count < 3 && totalProfit > 0) {
      label = 'Opportunity';
      recommendation = {
        type: 'explore',
        message: 'Excellent margins on low volume. This is an untapped opportunity—scale testing immediately.',
        impact: 'medium'
      };
    }

    return {
      productId: pid,
      productName: name,
      score: weightedScore,
      breakdown: {
        margin: Math.round(marginScore),
        profit: Math.round(profitScore),
        trend: Math.round(trendScore),
        activity: Math.round(activityScore)
      },
      confidence,
      label,
      recommendation,
      status,
      scoreChange: Math.round(scoreChange)
    };
  });

  return results.sort((a, b) => b.score - a.score);
}
