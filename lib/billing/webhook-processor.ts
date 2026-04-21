import { Prisma, SubscriptionStatus } from '@prisma/client';
import Stripe from 'stripe';
import { prisma } from '@/lib/db/client';
import { getPlanKeyFromStripePriceId, getStripeClient } from '@/lib/billing/stripe';

function toDate(value?: number | null) {
  return value ? new Date(value * 1000) : null;
}

export function toSubscriptionStatus(status: Stripe.Subscription.Status): SubscriptionStatus {
  if (status === 'active') return 'active';
  if (status === 'trialing') return 'trialing';
  if (status === 'past_due' || status === 'unpaid') return 'past_due';
  if (status === 'incomplete' || status === 'incomplete_expired') return 'incomplete';
  return 'canceled';
}

export async function syncStripeSubscription(stripeSubscription: Stripe.Subscription, metadataWorkspaceId?: string | null) {
  const customerId = typeof stripeSubscription.customer === 'string' ? stripeSubscription.customer : stripeSubscription.customer.id;
  const priceId = stripeSubscription.items.data[0]?.price?.id;
  const workspaceIdFromCustomer = await prisma.subscription.findFirst({
    where: { stripeCustomerId: customerId },
    select: { workspaceId: true },
  });
  const workspaceId = metadataWorkspaceId ?? workspaceIdFromCustomer?.workspaceId;

  if (!workspaceId) {
    throw new Error(`Unable to resolve workspace for Stripe customer ${customerId}`);
  }

  const data: Prisma.SubscriptionUncheckedCreateInput = {
    workspaceId,
    stripeCustomerId: customerId,
    stripeSubscriptionId: stripeSubscription.id,
    status: toSubscriptionStatus(stripeSubscription.status),
    planKey: priceId ? getPlanKeyFromStripePriceId(priceId) : 'free',
    billingInterval: stripeSubscription.items.data[0]?.price?.recurring?.interval === 'year' ? 'yearly' : 'monthly',
    currentPeriodStart: toDate(stripeSubscription.current_period_start),
    currentPeriodEnd: toDate(stripeSubscription.current_period_end),
    cancelAtPeriodEnd: stripeSubscription.cancel_at_period_end,
  };

  await prisma.subscription.upsert({
    where: { workspaceId },
    create: data,
    update: data,
  });

  return workspaceId;
}

export async function processBillingWebhookEvent(params: {
  eventType: string;
  payload: Prisma.JsonValue;
}) {
  const stripe = getStripeClient();
  let workspaceIdFromEvent: string | null = null;

  switch (params.eventType) {
    case 'checkout.session.completed': {
      const session = params.payload as unknown as Stripe.Checkout.Session;
      if (!session.subscription) break;

      const subscriptionId = typeof session.subscription === 'string' ? session.subscription : session.subscription.id;
      const stripeSubscription = await stripe.subscriptions.retrieve(subscriptionId);
      workspaceIdFromEvent = await syncStripeSubscription(stripeSubscription, session.metadata?.workspaceId);
      break;
    }
    case 'customer.subscription.created':
    case 'customer.subscription.updated':
    case 'customer.subscription.deleted': {
      const stripeSubscription = params.payload as unknown as Stripe.Subscription;
      workspaceIdFromEvent = await syncStripeSubscription(stripeSubscription);
      break;
    }
    default:
      break;
  }

  return { workspaceId: workspaceIdFromEvent };
}
