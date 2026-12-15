# saas-billing — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: Blueprint 1

```typescript
// Webhook handler (Next.js App Router)
import { validateEvent, WebhookVerificationError } from "@polar-sh/sdk/webhooks";

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get("webhook-signature") ?? "";

  try {
    const event = validateEvent(body, req.headers, process.env.POLAR_WEBHOOK_SECRET!);

    switch (event.type) {
      case "subscription.created":
      case "subscription.updated":
        await syncSubscription(event.data);
        break;
      case "subscription.canceled":
        await cancelSubscription(event.data.id);
        break;
    }
    return new Response(null, { status: 200 });
  } catch (e) {
    if (e instanceof WebhookVerificationError) {
      return new Response("Invalid signature", { status: 403 });
    }
    throw e;
  }
}
```

<a name="blueprint-2"></a>
## Blueprint 2: Idempotent Webhook Handler (Race Condition Prevention)

```typescript
// app/api/webhooks/stripe/route.ts
import Stripe from 'stripe';
import { db } from '@/lib/db';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: Request) {
  const body = await req.text(); // Raw body is mandatory
  const sig = req.headers.get('stripe-signature')!;

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch {
    return new Response('Invalid signature', { status: 400 });
  }

  // Idempotency: Atomic insert on unique constraint to guarantee zero race conditions
  try {
    await db.webhookEvent.create({
      data: {
        stripeEventId: event.id,
        eventType: event.type,
        processedAt: new Date(),
      },
    });
  } catch (err: any) {
    // Unique violation (e.g. Prisma code P2002) means this event is ALREADY processed or currently processing
    return new Response(JSON.stringify({ message: 'Event already received' }), { status: 200 });
  }

  // Process event safely knowing this invocation is guaranteed unique
  switch (event.type) {
    case 'customer.subscription.created':
    case 'customer.subscription.updated': {
      const sub = event.data.object as Stripe.Subscription;
      await db.subscription.upsert({
        where: { stripeSubId: sub.id },
        create: { stripeSubId: sub.id, status: sub.status, userId: sub.metadata.userId },
        update: { status: sub.status, currentPeriodEnd: new Date(sub.current_period_end * 1000) },
      });
      break;
    }
    case 'invoice.payment_failed': {
      const invoice = event.data.object as Stripe.Invoice;
      await sendDunningEmail(invoice.customer_email!);
      break;
    }
  }

  return new Response(null, { status: 200 });
}
```

<a name="blueprint-3"></a>
## Blueprint 3: 2. Mutation Webhook Handler & Real-Time Notification

```typescript
// app/api/webhooks/mutation/route.ts
import crypto from 'node:crypto';
import { db } from '@/lib/db';
import { pusherServer } from '@/lib/pusher';

function verifyMutationSignature(received: string | null, expectedSecret: string | undefined): boolean {
  if (!received || !expectedSecret) return false;
  const a = Buffer.from(received, 'utf8');
  const b = Buffer.from(expectedSecret, 'utf8');
  return a.byteLength === b.byteLength && crypto.timingSafeEqual(a, b);
}

export async function POST(req: Request) {
  const signature = req.headers.get("signature");
  if (!verifyMutationSignature(signature, process.env.BANK_MUTATION_SECRET)) {
    return Response.json({ error: "Unauthorized: Invalid signature" }, { status: 401 });
  }

  const mutations = await req.json();

  for (const mutation of mutations) {
    if (mutation.type === 'CR' && mutation.amount > 0) {
      // Atomic Update: Only update if still pending
      const updateResult = await db.transaction.updateMany({
        where: {
          totalAmount: mutation.amount,
          status: 'pending',
          provider: 'qris_static',
          expiresAt: { gt: new Date() }
        },
        data: { status: 'paid' }
      });

      if (updateResult.count > 0) {
        const tx = await db.transaction.findFirst({ where: { totalAmount: mutation.amount, status: 'paid' } });
        if (tx) {
          await db.subscription.create({
            data: { userId: tx.userId, provider: 'qris_static', status: 'active' }
          });
          // Trigger real-time notification to frontend
          await pusherServer.trigger(`payment-${tx.id}`, 'payment-success', { success: true });
        }
      }
    }
  }

  return new Response("OK", { status: 200 });
}
```

<a name="blueprint-4"></a>
## Blueprint 4: Blueprint 4

```typescript
export type SubscriptionStatus = 'trialing' | 'active' | 'past_due' | 'canceled' | 'paused';

export interface WorkspaceEntitlementState {
  status: SubscriptionStatus;
  plan: 'free' | 'pro' | 'enterprise';
  currentPeriodStartMs: number;
  currentPeriodEndMs: number;
  gracePeriodHours: number;
}

export function hasActivePaidEntitlement(state: WorkspaceEntitlementState, nowMs = Date.now()): boolean {
  if (state.status === 'active' || state.status === 'trialing') {
    return nowMs <= state.currentPeriodEndMs;
  }
  if (state.status === 'past_due') {
    const graceDeadlineMs = state.currentPeriodEndMs + state.gracePeriodHours * 3600_000;
    return nowMs <= graceDeadlineMs;
  }
  return false;
}

export function calculateMidCycleProrationCents(params: {
  currentPlanPriceCents: number;
  targetPlanPriceCents: number;
  periodStartMs: number;
  periodEndMs: number;
  changeTimestampMs: number;
}): { unusedCreditCents: number; newPlanChargeCents: number; netDeltaCents: number } {
  const totalDurationMs = Math.max(1, params.periodEndMs - params.periodStartMs);
  const remainingMs = Math.max(0, Math.min(totalDurationMs, params.periodEndMs - params.changeTimestampMs));
  const remainingFraction = remainingMs / totalDurationMs;

  const unusedCreditCents = Math.round(params.currentPlanPriceCents * remainingFraction);
  const newPlanChargeCents = Math.round(params.targetPlanPriceCents * remainingFraction);

  return {
    unusedCreditCents,
    newPlanChargeCents,
    netDeltaCents: newPlanChargeCents - unusedCreditCents,
  };
}
```

<a name="blueprint-5"></a>
## Blueprint 5: Polar.sh — Developer-First Billing (2026 Rising Star)

```typescript
import { Polar } from "@polar-sh/sdk";

const polar = new Polar({ accessToken: process.env.POLAR_ACCESS_TOKEN });

// Create a checkout session
const checkout = await polar.checkouts.custom.create({
  productId: "prod_xxxx",
  successUrl: "https://myapp.com/success?checkout={CHECKOUT_ID}",
  customerEmail: user.email,
  metadata: { userId: user.id },
});

// Redirect to checkout
return redirect(checkout.url);
```

<a name="blueprint-6"></a>
## Blueprint 6: Create Order (Server-Side)

```typescript
// app/api/paypal/create-order/route.ts
import { paypalClient } from '@/lib/paypal';
import paypal from '@paypal/checkout-server-sdk';

export async function POST() {
  const request = new paypal.orders.OrdersCreateRequest();
  request.prefer("return=representation");
  request.requestBody({
    intent: 'CAPTURE',
    purchase_units: [{ amount: { currency_code: 'USD', value: '29.99' } }]
  });

  const response = await paypalClient().execute(request);
  return Response.json({ id: response.result.id });
}
```

<a name="blueprint-7"></a>
## Blueprint 7: Capture Payment (Server-Side)

```typescript
// app/api/paypal/capture-order/route.ts
import { db } from '@/lib/db';
import { paypalClient } from '@/lib/paypal';
import paypal from '@paypal/checkout-server-sdk';

export async function POST(req: Request) {
  const { orderID, userId } = await req.json();
  const request = new paypal.orders.OrdersCaptureRequest(orderID);
  request.requestBody({});

  const response = await paypalClient().execute(request);
  if (response.result.status === 'COMPLETED') {
    // Grant access or update subscription in DB
    await db.subscription.create({
      data: { userId, provider: 'paypal', status: 'active' }
    });
    return Response.json({ success: true });
  }
  return Response.json({ success: false }, { status: 400 });
}
```

<a name="blueprint-8"></a>
## Blueprint 8: 1. Generate Unique Amount (Server-Side)

```typescript
import crypto from 'node:crypto';

// Add a cryptographically random 3-digit code (1..999) to the base price
export async function createQrisTransaction(userId: string, basePrice: number) {
  const uniqueCode = crypto.randomInt(1, 1000);
  const totalAmount = basePrice + uniqueCode;

  const transaction = await db.transaction.create({
    data: {
      userId, basePrice, uniqueCode, totalAmount,
      status: 'pending', provider: 'qris_static',
      expiresAt: new Date(Date.now() + 15 * 60 * 1000) // 15 mins expiry
    }
  });

  return {
    transactionId: transaction.id,
    totalAmount,
    qrisUrl: "https://myapp.com/static-qris.png" // User must manually input totalAmount
  };
}
```

<a name="blueprint-9"></a>
## Blueprint 9: Database Schema for Multi-Provider Billing

```typescript
// Drizzle ORM — supports Stripe, Polar, LemonSqueezy, PayPal, DOKU, QRIS Static
export const subscriptions = pgTable('subscriptions', {
  id: text('id').primaryKey(),
  workspaceId: text('workspace_id').references(() => workspaces.id).notNull(),
  provider: text('provider').$type<'stripe' | 'polar' | 'lemonsqueezy' | 'doku' | 'paypal' | 'qris_static'>().notNull(),
  externalCustomerId: text('external_customer_id').notNull(),
  externalSubId: text('external_sub_id').notNull().unique(),
  status: text('status').$type<'active' | 'trialing' | 'past_due' | 'canceled' | 'paused'>().notNull(),
  plan: text('plan').$type<'free' | 'pro' | 'enterprise'>().default('free').notNull(),
  currentPeriodEnd: timestamp('current_period_end'),
  cancelAtPeriodEnd: boolean('cancel_at_period_end').default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});
```
