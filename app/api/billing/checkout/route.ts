import { NextRequest } from 'next/server';
import { apiError, apiOk, handleRouteError } from '@/lib/api/http';
import { WORKSPACE_BILLING_ROLES, requireWorkspaceAccess } from '@/lib/api/authz';
import { z } from 'zod';
import { checkRateLimit, getRequesterKey } from '@/lib/api/rate-limit';
import { getAppBaseUrl, getStripeClient, getStripePriceId } from '@/lib/billing/stripe';
import { prisma } from '@/lib/db/client';

const checkoutSchema = z.object({
  workspaceId: z.string().uuid(),
  planKey: z.enum(['growth', 'scale']),
});

export async function POST(request: NextRequest) {
  try {
    const rate = checkRateLimit({ key: `billing-checkout::${getRequesterKey(request)}`, limit: 20, windowMs: 60_000 });
    if (!rate.ok) return apiError('forbidden', 'Rate limit exceeded. Please retry shortly.', 429, { retryAfterMs: rate.retryAfterMs });

    const payload = checkoutSchema.parse(await request.json());

    const authz = await requireWorkspaceAccess(payload.workspaceId, WORKSPACE_BILLING_ROLES);
    if ('error' in authz) return authz.error;

    const stripe = getStripeClient();
    const workspace = await prisma.workspace.findUnique({
      where: { id: payload.workspaceId },
      include: { subscription: true },
    });
    if (!workspace) return apiError('not_found', 'Workspace not found.', 404);

    let customerId = workspace.subscription?.stripeCustomerId ?? null;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: authz.user.email,
        metadata: {
          workspaceId: workspace.id,
          workspaceSlug: workspace.slug,
        },
      });
      customerId = customer.id;

      await prisma.subscription.upsert({
        where: { workspaceId: workspace.id },
        create: {
          workspaceId: workspace.id,
          stripeCustomerId: customerId,
          planKey: 'free',
          status: 'trialing',
          billingInterval: 'monthly',
        },
        update: {
          stripeCustomerId: customerId,
        },
      });
    }

    const appBaseUrl = getAppBaseUrl();
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      customer: customerId,
      success_url: `${appBaseUrl}/app/settings?checkout=success`,
      cancel_url: `${appBaseUrl}/app/settings?checkout=canceled`,
      metadata: {
        workspaceId: workspace.id,
        planKey: payload.planKey,
      },
      line_items: [
        {
          price: getStripePriceId(payload.planKey),
          quantity: 1,
        },
      ],
      allow_promotion_codes: true,
    });

    return apiOk({
      checkoutUrl: session.url,
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
