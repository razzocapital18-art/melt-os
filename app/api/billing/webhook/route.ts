import { NextRequest } from 'next/server';
import { Prisma } from '@prisma/client';
import { apiError, apiOk, handleRouteError } from '@/lib/api/http';
import { prisma } from '@/lib/db/client';
import { getStripeClient } from '@/lib/billing/stripe';
import { processBillingWebhookEvent } from '@/lib/billing/webhook-processor';
import { logEvent } from '@/lib/observability/logger';

const MAX_RETRY_ATTEMPTS = 5;

export async function POST(request: NextRequest) {
  let stripeEventId: string | null = null;
  try {
    const stripeWebhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
    if (!stripeWebhookSecret) {
      return apiError('internal_error', 'Missing STRIPE_WEBHOOK_SECRET.', 500);
    }

    const signature = request.headers.get('stripe-signature');
    if (!signature) {
      return apiError('forbidden', 'Missing Stripe signature header.', 400);
    }

    const payload = await request.text();
    const stripe = getStripeClient();
    const event = stripe.webhooks.constructEvent(payload, signature, stripeWebhookSecret);
    stripeEventId = event.id;
    logEvent('info', 'billing.webhook.received', { stripeEventId: event.id, eventType: event.type });

    const existing = await prisma.stripeWebhookEvent.findUnique({
      where: { stripeEventId: event.id },
      select: { id: true, status: true },
    });
    if (existing?.status === 'processed') {
      logEvent('info', 'billing.webhook.deduped', { stripeEventId: event.id });
      return apiOk({ received: true, deduped: true });
    }

    await prisma.stripeWebhookEvent.upsert({
      where: { stripeEventId: event.id },
      create: {
        stripeEventId: event.id,
        eventType: event.type,
        status: 'processing',
        payload: event.data.object as Prisma.JsonObject,
      },
      update: {
        status: 'processing',
        eventType: event.type,
        payload: event.data.object as Prisma.JsonObject,
        failureReason: null,
      },
    });

    const result = await processBillingWebhookEvent({
      eventType: event.type,
      payload: event.data.object as Prisma.JsonObject,
    });

    await prisma.stripeWebhookEvent.update({
      where: { stripeEventId: event.id },
      data: {
        status: 'processed',
        processedAt: new Date(),
        workspaceId: result.workspaceId,
        retryCount: 0,
        nextRetryAt: null,
      },
    });
    logEvent('info', 'billing.webhook.processed', { stripeEventId: event.id, workspaceId: result.workspaceId });

    return apiOk({ received: true });
  } catch (error) {
    if (stripeEventId) {
      await prisma.stripeWebhookEvent.updateMany({
        where: { stripeEventId },
        data: {
          status: 'retry_pending',
          retryCount: { increment: 1 },
          nextRetryAt: new Date(Date.now() + 60_000),
          failureReason: error instanceof Error ? error.message : 'Unknown webhook processing error.',
        },
      });
      logEvent('warn', 'billing.webhook.retry_scheduled', {
        stripeEventId,
        error: error instanceof Error ? error.message : 'Unknown webhook error',
      });
      await prisma.stripeWebhookEvent.updateMany({
        where: { stripeEventId, retryCount: { gte: MAX_RETRY_ATTEMPTS } },
        data: {
          status: 'dead_letter',
          deadLetteredAt: new Date(),
        },
      });
    }
    logEvent('error', 'billing.webhook.failed', {
      stripeEventId,
      error: error instanceof Error ? error.message : 'Unknown webhook processing error',
    });
    return handleRouteError(error);
  }
}
