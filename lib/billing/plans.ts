export type PlanKey = 'free' | 'growth' | 'scale';

export type PlanDefinition = {
  key: PlanKey;
  label: string;
  monthlyPriceUsd: number;
  domainLimit: number;
  seatLimit: number;
  scanRunMonthlyLimit: number;
};

export const PLAN_DEFINITIONS: Record<PlanKey, PlanDefinition> = {
  free: {
    key: 'free',
    label: 'Free',
    monthlyPriceUsd: 0,
    domainLimit: 1,
    seatLimit: 3,
    scanRunMonthlyLimit: 500,
  },
  growth: {
    key: 'growth',
    label: 'Growth',
    monthlyPriceUsd: 499,
    domainLimit: 5,
    seatLimit: 10,
    scanRunMonthlyLimit: 5000,
  },
  scale: {
    key: 'scale',
    label: 'Scale',
    monthlyPriceUsd: 1499,
    domainLimit: 20,
    seatLimit: 50,
    scanRunMonthlyLimit: 50000,
  },
};

export function getPlanDefinition(planKey?: string | null) {
  const key = (planKey as PlanKey) ?? 'free';
  return PLAN_DEFINITIONS[key] ?? PLAN_DEFINITIONS.free;
}
