export function getRuntimeMode() {
  const hasSupabase = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const hasStripeSecret = Boolean(process.env.STRIPE_SECRET_KEY);
  const hasStripeWebhook = Boolean(process.env.STRIPE_WEBHOOK_SECRET);
  const hasStripePrices = Boolean(process.env.STRIPE_PRICE_ID_GROWTH && process.env.STRIPE_PRICE_ID_SCALE);
  const hasStripe = hasStripeSecret && hasStripeWebhook && hasStripePrices;
  const hasDemoFallback = Boolean(process.env.DEMO_USER_EMAIL) && !hasSupabase;

  return {
    hasSupabase,
    hasStripe,
    hasStripeSecret,
    hasStripeWebhook,
    hasStripePrices,
    hasDemoFallback,
    readyForProductionAuth: hasSupabase,
    readyForProductionBilling: hasStripe,
  };
}
