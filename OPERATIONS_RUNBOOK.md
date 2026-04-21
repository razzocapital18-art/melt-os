# Aurix Operations Runbook (Billing + API)

## SLO targets

- **Billing webhook ingestion availability:** 99.9% monthly.
- **Billing webhook processing latency:** 99% of events processed in < 5 minutes (including retries).
- **Retry queue health:** dead-lettered billing webhook events must remain at 0 during normal operation.

## Alerting recommendations

1. Alert when `billing.webhook.failed` log count exceeds 5 in 10 minutes.
2. Alert when `billing.webhook.retry_batch.completed.deadLettered > 0`.
3. Alert when `billing.webhook.retry_batch.started.batchSize` remains > 0 for sustained periods (queue not draining).

## Runbook: billing incidents

### 1) Checkout succeeded in Stripe but Aurix plan did not update

1. Check webhook route health and logs for `billing.webhook.received` and `billing.webhook.processed`.
2. Inspect `StripeWebhookEvent` rows for the Stripe event id:
   - `status=processed`: verify subscription mapping in `Subscription`.
   - `status=retry_pending`: run retry endpoint manually.
   - `status=dead_letter`: inspect `failureReason`, then replay once resolved.

### 2) Retry queue stuck

1. Verify `BILLING_RETRY_TOKEN` is configured.
2. Trigger retry endpoint:
   - `POST /api/billing/webhook/retry`
   - header `x-aurix-retry-token: <BILLING_RETRY_TOKEN>`
3. Confirm logs:
   - `billing.webhook.retry_batch.started`
   - `billing.webhook.retry_batch.completed`

### 3) Dead-lettered webhook events

1. Query dead-letter rows from `StripeWebhookEvent`.
2. Validate root cause from `failureReason` (missing env, Stripe API outage, malformed payload).
3. Fix root cause and move events back to `retry_pending` (or replay manually through an admin script/endpoint).

## Security notes

- Keep `BILLING_RETRY_TOKEN` and Stripe secrets in secret manager, never in source control.
- Restrict retry endpoint invocation to trusted automation only.
