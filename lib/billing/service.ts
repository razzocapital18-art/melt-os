import { prisma } from '@/lib/db/client';
import { getPlanDefinition } from '@/lib/billing/plans';
import { getStripeClient } from '@/lib/billing/stripe';

export async function getWorkspaceBillingState(workspaceId: string) {
  const subscription = await prisma.subscription.findUnique({
    where: { workspaceId },
  });

  const plan = getPlanDefinition(subscription?.planKey);

  return {
    subscription,
    plan,
    limits: {
      domains: subscription?.domainLimit ?? plan.domainLimit,
      seats: subscription?.seatLimit ?? plan.seatLimit,
      monthlyScans: subscription?.scanRunMonthlyLimit ?? plan.scanRunMonthlyLimit,
    },
  };
}

export async function getWorkspaceInvoices(workspaceId: string) {
  const subscription = await prisma.subscription.findUnique({
    where: { workspaceId },
    select: { stripeCustomerId: true },
  });

  if (!subscription?.stripeCustomerId || !process.env.STRIPE_SECRET_KEY) {
    return [];
  }

  const stripe = getStripeClient();
  const invoices = await stripe.invoices.list({
    customer: subscription.stripeCustomerId,
    limit: 10,
  });

  return invoices.data.map((invoice) => ({
    id: invoice.id,
    status: invoice.status ?? 'draft',
    amountPaid: invoice.amount_paid,
    currency: invoice.currency,
    created: invoice.created,
    hostedInvoiceUrl: invoice.hosted_invoice_url,
    invoicePdf: invoice.invoice_pdf,
  }));
}
