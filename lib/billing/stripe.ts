import Stripe from 'stripe';
import type { PlanKey } from '@/lib/billing/plans';

let stripeClient: Stripe | null = null;

function requireEnv(name: string) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required billing environment variable: ${name}`);
  }

  return value;
}

export function getStripeClient() {
  if (stripeClient) {
    return stripeClient;
  }

  stripeClient = new Stripe(requireEnv('STRIPE_SECRET_KEY'), {
    apiVersion: '2025-03-31.basil',
  });

  return stripeClient;
}

export function getAppBaseUrl() {
  return process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
}

export function getStripePriceId(planKey: Extract<PlanKey, 'growth' | 'scale'>) {
  if (planKey === 'growth') {
    return requireEnv('STRIPE_PRICE_ID_GROWTH');
  }

  return requireEnv('STRIPE_PRICE_ID_SCALE');
}

export function getPlanKeyFromStripePriceId(priceId: string): PlanKey {
  if (priceId === process.env.STRIPE_PRICE_ID_GROWTH) {
    return 'growth';
  }

  if (priceId === process.env.STRIPE_PRICE_ID_SCALE) {
    return 'scale';
  }

  return 'free';
}
