import { NextRequest } from 'next/server';
import { apiError, apiOk, handleRouteError } from '@/lib/api/http';
import { WORKSPACE_BILLING_ROLES, requireWorkspaceAccess } from '@/lib/api/authz';
import { z } from 'zod';
import { checkRateLimit, getRequesterKey } from '@/lib/api/rate-limit';
import { getAppBaseUrl, getStripeClient } from '@/lib/billing/stripe';
import { prisma } from '@/lib/db/client';

const portalSchema = z.object({
  workspaceId: z.string().uuid(),
});

export async function POST(request: NextRequest) {
  try {
    const rate = checkRateLimit({ key: `billing-portal::${getRequesterKey(request)}`, limit: 20, windowMs: 60_000 });
    if (!rate.ok) return apiError('forbidden', 'Rate limit exceeded. Please retry shortly.', 429, { retryAfterMs: rate.retryAfterMs });

    const payload = portalSchema.parse(await request.json());

    const authz = await requireWorkspaceAccess(payload.workspaceId, WORKSPACE_BILLING_ROLES);
    if ('error' in authz) return authz.error;

    const stripe = getStripeClient();
    const subscription = await prisma.subscription.findUnique({
      where: { workspaceId: payload.workspaceId },
    });
    if (!subscription?.stripeCustomerId) {
      return apiError('forbidden', 'No Stripe customer found for this workspace. Start checkout first.', 400);
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: subscription.stripeCustomerId,
      return_url: `${getAppBaseUrl()}/app/settings`,
    });

    return apiOk({
      portalUrl: session.url,
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
