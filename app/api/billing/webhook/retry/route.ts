import { NextRequest } from 'next/server';
import { apiError, apiOk, handleRouteError } from '@/lib/api/http';
import { prisma } from '@/lib/db/client';
import { processBillingWebhookEvent } from '@/lib/billing/webhook-processor';
import { logEvent } from '@/lib/observability/logger';

const MAX_RETRY_ATTEMPTS = 5;

function isAuthorized(request: NextRequest) {
  const token = process.env.BILLING_RETRY_TOKEN;
  if (!token) return false;
  return request.headers.get('x-aurix-retry-token') === token;
}

export async function POST(request: NextRequest) {
  try {
    if (!isAuthorized(request)) {
      return apiError('forbidden', 'Invalid retry authorization token.', 403);
    }

    const batch = await prisma.stripeWebhookEvent.findMany({
      where: {
        status: 'retry_pending',
        retryCount: { lt: MAX_RETRY_ATTEMPTS },
        OR: [{ nextRetryAt: null }, { nextRetryAt: { lte: new Date() } }],
      },
      orderBy: { createdAt: 'asc' },
      take: 25,
    });

    let processed = 0;
    let deadLettered = 0;
    let failed = 0;
    logEvent('info', 'billing.webhook.retry_batch.started', { batchSize: batch.length });

    for (const event of batch) {
      try {
        const result = await processBillingWebhookEvent({
          eventType: event.eventType,
          payload: event.payload,
        });

        await prisma.stripeWebhookEvent.update({
          where: { id: event.id },
          data: {
            status: 'processed',
            processedAt: new Date(),
            workspaceId: result.workspaceId ?? event.workspaceId,
            failureReason: null,
            nextRetryAt: null,
          },
        });
        processed += 1;
        logEvent('info', 'billing.webhook.retry_event.processed', { stripeEventId: event.stripeEventId });
      } catch (error) {
        const nextRetryCount = event.retryCount + 1;
        const shouldDeadLetter = nextRetryCount >= MAX_RETRY_ATTEMPTS;

        await prisma.stripeWebhookEvent.update({
          where: { id: event.id },
          data: {
            retryCount: nextRetryCount,
            status: shouldDeadLetter ? 'dead_letter' : 'retry_pending',
            nextRetryAt: shouldDeadLetter ? null : new Date(Date.now() + 5 * 60_000),
            deadLetteredAt: shouldDeadLetter ? new Date() : null,
            failureReason: error instanceof Error ? error.message : 'Unknown retry failure.',
          },
        });

        if (shouldDeadLetter) deadLettered += 1;
        else failed += 1;
        logEvent('warn', 'billing.webhook.retry_event.failed', {
          stripeEventId: event.stripeEventId,
          shouldDeadLetter,
          retryCount: nextRetryCount,
          error: error instanceof Error ? error.message : 'Unknown retry failure.',
        });
      }
    }

    logEvent('info', 'billing.webhook.retry_batch.completed', { processed, failed, deadLettered });

    return apiOk({
      scanned: batch.length,
      processed,
      failed,
      deadLettered,
    });
  } catch (error) {
    logEvent('error', 'billing.webhook.retry_batch.errored', {
      error: error instanceof Error ? error.message : 'Unknown retry batch error',
    });
    return handleRouteError(error);
  }
}
