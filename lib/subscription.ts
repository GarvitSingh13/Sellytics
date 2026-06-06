/**
 * Centralized feature gating structure to seamlessly extend modular
 * Pro/Premium limits in the future without muddying component logic.
 */

export type UserPlan = 'free' | 'pro';

// Stub frontend state generator for current phase
export function getUserPlan(): UserPlan {
  // Hardcoded to 'free' to test the paywall/upsell friction
  return 'free';
}

export const FREE_PLAN_LIMITS = {
  maxProducts: 5,
  maxCalculations: 50,
  canExportCSV: false,
};

export function checkFeatureLimit(feature: keyof typeof FREE_PLAN_LIMITS, currentValue: number | boolean): { allowed: boolean; reason?: string } {
  const limit = FREE_PLAN_LIMITS[feature];
  
  if (typeof limit === 'number' && typeof currentValue === 'number') {
    if (currentValue >= limit) {
      return { allowed: false, reason: `LIMIT_REACHED` };
    }
  }

  if (typeof limit === 'boolean' && typeof currentValue === 'boolean') {
    // If the feature requires a boolean flag (e.g., must be Pro), check it here
    if (limit === false && currentValue === true) {
       return { allowed: false, reason: 'PRO_FEATURE_ONLY' };
    }
  }

  return { allowed: true };
}
