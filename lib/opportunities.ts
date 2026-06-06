import type { ProductPerf } from '@/lib/analytics';

// ─── Types ────────────────────────────────────────────────────────────────────

export type OpportunityType = 'trending' | 'margin' | 'risk';

export interface Opportunity {
  type: OpportunityType;
  title: string;
  message: string;
  icon: string;
}

// ─── Engine ──────────────────────────────────────────────────────────────────

export function generateOpportunities(products: ProductPerf[]): Opportunity[] {
  const opportunities: Opportunity[] = [];

  for (const product of products) {
    if (opportunities.length >= 3) break;

    // 1. Risk Alert — highest priority, catch it first
    if (product.totalProfit < 0 || product.avgMargin < 10) {
      opportunities.push({
        type: 'risk',
        title: 'Risk Detected',
        message: `${product.name} is underperforming. Review pricing or costs.`,
        icon: '⚠️',
      });
      continue;
    }

    // 2. High Margin Opportunity — strong margins but low activity
    if (product.avgMargin > 50 && product.count < 4) {
      opportunities.push({
        type: 'margin',
        title: 'High Margin Opportunity',
        message: `${product.name} has strong margins but low activity. Consider scaling.`,
        icon: '💡',
      });
      continue;
    }

    // 3. Trending Opportunity — positive profit AND decent activity
    if (product.totalProfit > 0 && product.count >= 4) {
      opportunities.push({
        type: 'trending',
        title: 'Trending Opportunity',
        message: `${product.name} is gaining momentum. Consider increasing stock or ads.`,
        icon: '🔥',
      });
    }
  }

  return opportunities;
}
