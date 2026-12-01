// Atomic "claim" for fulfilling a Stripe session, using only Stripe itself
// (no database). Stripe idempotency keys make the first caller's update the
// only non-replayed one: a concurrent or repeated caller gets either an
// "idempotency key in use" error or a replayed response.

export const CLAIM_STALE_MS = 2 * 60 * 1000;

// Minimal shape of the Stripe client we use, so this can be unit tested.
export interface ClaimStripe {
  checkout: {
    sessions: {
      update(
        id: string,
        params: { metadata: Record<string, string> },
        options: { idempotencyKey: string }
      ): Promise<{
        metadata?: Record<string, string> | null;
        lastResponse?: { headers?: Record<string, string | undefined> };
      }>;
    };
  };
}

export type ClaimResult =
  | { status: "claimed" }
  // Another delivery is working on it right now: ask Stripe to retry later.
  | { status: "in_progress" }
  // A previous attempt claimed it a while ago; it is safe to try again.
  | { status: "stale_retry" };

export async function claimSession(
  stripe: ClaimStripe,
  sessionId: string,
  now: number = Date.now()
): Promise<ClaimResult> {
  try {
    const updated = await stripe.checkout.sessions.update(
      sessionId,
      { metadata: { fulfillment_claimed_at: String(now) } },
      { idempotencyKey: `fulfill-claim-${sessionId}` }
    );
    const replayed =
      updated.lastResponse?.headers?.["idempotent-replayed"] === "true";
    if (!replayed) return { status: "claimed" };

    const claimedAt = Number(updated.metadata?.fulfillment_claimed_at || 0);
    return now - claimedAt < CLAIM_STALE_MS
      ? { status: "in_progress" }
      : { status: "stale_retry" };
  } catch (err) {
    const e = err as { type?: string; code?: string };
    if (e.type === "StripeIdempotencyError" || e.code === "idempotency_key_in_use") {
      return { status: "in_progress" };
    }
    throw err;
  }
}
