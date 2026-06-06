import type { Calculation } from '@/types';

// ─── Types ────────────────────────────────────────────────────────────────────

export type LossType =
  | 'negative_profit'       // Product is losing money per sale
  | 'high_ad_low_return'    // Ad spend > 40% of revenue with poor margin
  | 'repeated_loss'         // Same product has multiple consecutive losing calcs
  | 'below_breakeven';      // Selling price is below cost + fees (structural loss)

export interface LossAlert {
  type: LossType;
  productId: string | null;
  productName: string;
  /** Human-readable explanation of the loss */
  detail: string;
  /** Estimated daily / per-sale loss amount in ₹ */
  lossAmount: number;
  /** Suggested action to fix it */
  fix: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const fCur = (v: number) => `₹${Math.round(Math.abs(v)).toLocaleString('en-IN')}`;

// ─── Loss Detection Engine ────────────────────────────────────────────────────

/**
 * Analyses calculations and returns structured loss alerts.
 * Covers: negative-profit products, high ad spend with low ROAS,
 * repeated consecutive losses on the same product, and below-break-even pricing.
 *
 * Pure function — no side-effects.
 */
export function detectLosses(calculations: Calculation[]): LossAlert[] {
  if (!calculations.length) return [];

  const alerts: LossAlert[] = [];
  const seen = new Set<string>(); // prevent duplicate alerts per product

  // ── Group by product ───────────────────────────────────────────────────────
  const productGroups: Record<string, { name: string; calcs: Calculation[] }> = {};
  for (const c of calculations) {
    const pid  = c.product_id ?? 'unlinked';
    const name = c.products?.name ?? 'Uncatalogued Item';
    if (!productGroups[pid]) productGroups[pid] = { name, calcs: [] };
    productGroups[pid].calcs.push(c);
  }

  for (const [pid, { name, calcs }] of Object.entries(productGroups)) {
    // Sort chronologically
    const sorted = [...calcs].sort(
      (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
    );

    const totalProfit  = sorted.reduce((s, c) => s + (c.profit ?? 0), 0);
    const avgProfit    = totalProfit / sorted.length;
    const avgMargin    = sorted.reduce((s, c) => s + (c.margin ?? 0), 0) / sorted.length;
    const avgAdCost    = sorted.reduce((s, c) => s + (c.ad_cost ?? 0), 0) / sorted.length;
    const avgSellPrice = sorted.reduce((s, c) => s + (c.selling_price ?? 0), 0) / sorted.length;

    // ── 1. NEGATIVE PROFIT PRODUCT ──────────────────────────────────────────
    if (totalProfit < 0 && !seen.has(`neg-${pid}`)) {
      const avgLossPerSale = Math.abs(avgProfit);
      alerts.push({
        type: 'negative_profit',
        productId: pid === 'unlinked' ? null : pid,
        productName: name,
        detail: `"${name}" has a net loss of ${fCur(totalProfit)} across ${sorted.length} sale${sorted.length !== 1 ? 's' : ''} (avg ${fCur(avgLossPerSale)} lost per sale).`,
        lossAmount: Math.abs(totalProfit),
        fix: `Pause ads immediately. Either raise selling price by at least ${fCur(avgLossPerSale)} or reduce cost price to restore profitability.`,
      });
      seen.add(`neg-${pid}`);
    }

    // ── 2. HIGH AD SPEND WITH LOW RETURN ────────────────────────────────────
    // Trigger: ad cost > 35% of selling price AND margin < 20%
    const adToRevenueRatio = avgSellPrice > 0 ? avgAdCost / avgSellPrice : 0;
    if (
      adToRevenueRatio > 0.35 &&
      avgMargin < 20 &&
      avgProfit > 0 && // still technically profitable — but barely
      !seen.has(`ad-${pid}`)
    ) {
      const impliedDailyAdSpend = avgAdCost * sorted.length;
      const roas = avgSellPrice > 0 ? avgSellPrice / avgAdCost : 0;
      alerts.push({
        type: 'high_ad_low_return',
        productId: pid === 'unlinked' ? null : pid,
        productName: name,
        detail: `"${name}" — ad spend is ${(adToRevenueRatio * 100).toFixed(0)}% of revenue (ROAS ${roas.toFixed(1)}x). You are paying ${fCur(avgAdCost)}/sale in ads with only ${avgMargin.toFixed(1)}% margin.`,
        lossAmount: impliedDailyAdSpend * (1 - avgMargin / 100),
        fix: `Cut ad spend by 20–30% (target ${fCur(avgAdCost * 0.7)}/sale) or raise selling price by ${fCur(avgSellPrice * 0.1)} to improve ROAS above 3x.`,
      });
      seen.add(`ad-${pid}`);
    }

    // ── 3. REPEATED CONSECUTIVE LOSSES ──────────────────────────────────────
    // Trigger: last 3 calcs are all losses
    if (sorted.length >= 3 && !seen.has(`rep-${pid}`)) {
      const lastThree = sorted.slice(-3);
      const allLosses = lastThree.every(c => (c.profit ?? 0) < 0);
      if (allLosses) {
        const streak3Loss = lastThree.reduce((s, c) => s + Math.abs(c.profit ?? 0), 0);
        alerts.push({
          type: 'repeated_loss',
          productId: pid === 'unlinked' ? null : pid,
          productName: name,
          detail: `"${name}" has lost money on the last 3 consecutive calculations — total loss ${fCur(streak3Loss)}. This is a structural problem, not a one-off.`,
          lossAmount: streak3Loss,
          fix: `Stop running ads on this product. Review cost price, platform fees, and consider a new supplier or discontinuing the SKU.`,
        });
        seen.add(`rep-${pid}`);
      }
    }

    // ── 4. BELOW BREAK-EVEN PRICING ─────────────────────────────────────────
    // Trigger: any single calc where selling_price < cost_price + fees (before ads)
    for (const c of sorted) {
      const breakEven = (c.cost_price ?? 0) + (c.fees ?? 0);
      if ((c.selling_price ?? 0) < breakEven && !seen.has(`bev-${c.id}`)) {
        const deficit = breakEven - (c.selling_price ?? 0);
        alerts.push({
          type: 'below_breakeven',
          productId: pid === 'unlinked' ? null : pid,
          productName: name,
          detail: `"${name}" is priced at ${fCur(c.selling_price)} but break-even (cost + fees) is ${fCur(breakEven)} — you lose ${fCur(deficit)} per sale before ads.`,
          lossAmount: deficit,
          fix: `Immediately raise selling price to at least ${fCur(breakEven + (c.ad_cost ?? 0))} to cover all costs. Current pricing guarantees a loss.`,
        });
        seen.add(`bev-${c.id}`);
        break; // one alert per product is enough
      }
    }
  }

  // Sort by lossAmount descending — biggest bleeds first
  return alerts.sort((a, b) => b.lossAmount - a.lossAmount);
}
