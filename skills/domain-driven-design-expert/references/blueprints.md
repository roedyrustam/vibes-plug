# domain-driven-design-expert — Code Blueprints

Production code templates offloaded via Progressive Disclosure from `SKILL.md`.

<a name="blueprint-1"></a>
## Blueprint 1: 2. Tactical Pattern: Immutable Value Object & Aggregate Root (TypeScript)

```typescript
// src/domain/shared/value-objects/Money.ts
export type CurrencyCode = 'USD' | 'IDR' | 'EUR';

export class Money {
  public readonly amountMinor: bigint;
  public readonly currency: CurrencyCode;

  private constructor(amountMinor: bigint, currency: CurrencyCode) {
    if (amountMinor < 0n) {
      throw new Error('DOMAIN_INVARIANT_VIOLATION: Money amount cannot be negative.');
    }
    this.amountMinor = amountMinor;
    this.currency = currency;
  }

  public static fromMinorUnits(amountMinor: bigint | number, currency: CurrencyCode): Money {
    const normalized = typeof amountMinor === 'number' ? BigInt(Math.round(amountMinor)) : amountMinor;
    return new Money(normalized, currency);
  }

  public add(other: Money): Money {
    if (this.currency !== other.currency) {
      throw new Error(`CURRENCY_MISMATCH: Cannot add ${other.currency} to ${this.currency}.`);
    }
    return new Money(this.amountMinor + other.amountMinor, this.currency);
  }

  public equals(other: Money): boolean {
    return this.amountMinor === other.amountMinor && this.currency === other.currency;
  }
}

// src/domain/order/OrderAggregate.ts
export interface DomainEvent {
  readonly eventName: string;
  readonly occurredAtIso: string;
  readonly aggregateId: string;
}

export class OrderPaidEvent implements DomainEvent {
  public readonly eventName = 'order.paid.v1';
  public readonly occurredAtIso = new Date().toISOString();
  constructor(
    public readonly aggregateId: string,
    public readonly paidAmountMinor: string,
    public readonly currency: CurrencyCode
  ) {}
}

export class OrderAggregate {
  private readonly domainEvents: DomainEvent[] = [];

  constructor(
    public readonly id: string,
    public readonly tenantId: string,
    private total: Money,
    private status: 'DRAFT' | 'PAID' | 'CANCELLED' = 'DRAFT',
    private version: number = 1
  ) {}

  public getStatus(): 'DRAFT' | 'PAID' | 'CANCELLED' {
    return this.status;
  }

  public getTotal(): Money {
    return this.total;
  }

  public getVersion(): number {
    return this.version;
  }

  public markAsPaid(paymentAmount: Money): void {
    if (this.status !== 'DRAFT') {
      throw new Error(`INVALID_STATE_TRANSITION: Cannot pay order in ${this.status} state.`);
    }
    if (!this.total.equals(paymentAmount)) {
      throw new Error('PAYMENT_AMOUNT_MISMATCH: Paid amount does not match order total.');
    }
    this.status = 'PAID';
    this.version += 1;
    this.domainEvents.push(
      new OrderPaidEvent(this.id, this.total.amountMinor.toString(), this.total.currency)
    );
  }

  public pullDomainEvents(): DomainEvent[] {
    const events = [...this.domainEvents];
    this.domainEvents.length = 0;
    return events;
  }
}
```

<a name="blueprint-2"></a>
## Blueprint 2: Transactional Outbox & Domain Event Dispatcher (TypeScript)

```typescript
export interface DomainEventPayload {
  readonly eventId: string;
  readonly aggregateId: string;
  readonly eventType: string;
  readonly occurredAt: string;
  readonly payload: Record<string, unknown>;
}

export interface OutboxRepository {
  insertOutboxEvents(events: readonly DomainEventPayload[]): Promise<void>;
}

export abstract class AggregateRoot<TId extends string> {
  private readonly uncommittedEvents: DomainEventPayload[] = [];

  constructor(public readonly id: TId) {}

  protected recordDomainEvent(eventType: string, payload: Record<string, unknown>): void {
    this.uncommittedEvents.push({
      eventId: crypto.randomUUID(),
      aggregateId: this.id,
      eventType,
      occurredAt: new Date().toISOString(),
      payload
    });
  }

  public pullDomainEvents(): readonly DomainEventPayload[] {
    const events = [...this.uncommittedEvents];
    this.uncommittedEvents.length = 0;
    return events;
  }
}
```

<a name="blueprint-3"></a>
## Blueprint 3: Blueprint 3

```typescript
// src/domain/shared/specification/Specification.ts
export interface ISpecification<T> {
  isSatisfiedBy(candidate: T): boolean;
  and(other: ISpecification<T>): ISpecification<T>;
}

export abstract class CompositeSpecification<T> implements ISpecification<T> {
  public abstract isSatisfiedBy(candidate: T): boolean;

  public and(other: ISpecification<T>): ISpecification<T> {
    return new AndSpecification(this, other);
  }
}

class AndSpecification<T> extends CompositeSpecification<T> {
  constructor(
    private readonly left: ISpecification<T>,
    private readonly right: ISpecification<T>
  ) {
    super();
  }

  public isSatisfiedBy(candidate: T): boolean {
    return this.left.isSatisfiedBy(candidate) && this.right.isSatisfiedBy(candidate);
  }
}

export class OptimisticConcurrencyError extends Error {
  constructor(aggregateName: string, aggregateId: string, expectedVersion: number) {
    super(
      `OPTIMISTIC_LOCK_CONFLICT: ${aggregateName}[${aggregateId}] at version ${expectedVersion} was modified concurrently.`
    );
    this.name = 'OptimisticConcurrencyError';
  }
}
```

<a name="blueprint-4"></a>
## Blueprint 4: Anti-Corruption Layer (ACL) External Webhook Translator (TypeScript)

```typescript
// src/infrastructure/acl/PaymentGatewayAclTranslator.ts
import { z } from 'zod';
import { Money, type CurrencyCode } from '../../domain/shared/value-objects/Money';

const ExternalWebhookPayloadSchema = z.object({
  trx_id: z.string().min(1),
  order_reference: z.string().uuid(),
  gross_amount_minor: z.number().int().nonnegative(),
  iso_currency: z.enum(['USD', 'IDR', 'EUR']),
  settlement_state: z.enum(['SETTLED', 'EXPIRED', 'FAILED']),
});

export interface DomainSettlementCommand {
  readonly externalTransactionId: string;
  readonly orderId: string;
  readonly settledMoney: Money;
  readonly isSettled: boolean;
}

export class PaymentGatewayAclTranslator {
  public static toDomainCommand(rawPayload: unknown): DomainSettlementCommand {
    const parsed = ExternalWebhookPayloadSchema.parse(rawPayload);
    const currency: CurrencyCode = parsed.iso_currency;
    return {
      externalTransactionId: parsed.trx_id,
      orderId: parsed.order_reference,
      settledMoney: Money.fromMinorUnits(parsed.gross_amount_minor, currency),
      isSettled: parsed.settlement_state === 'SETTLED',
    };
  }
}
```

<a name="blueprint-5"></a>
## Blueprint 5: 3. Transactional Outbox Relay & Aggregate Event Dispatcher / Relay Outbox Transaksional & Dispatcher Event

```typescript
export interface DomainEventPayload {
  eventId: string;
  aggregateId: string;
  eventType: string;
  occurredAt: string;
  payload: Record<string, unknown>;
}

export class AggregateRootBase {
  private readonly uncommittedEvents: DomainEventPayload[] = [];

  protected recordEvent(event: DomainEventPayload): void {
    this.uncommittedEvents.push(Object.freeze({ ...event }));
  }

  public pullDomainEvents(): ReadonlyArray<DomainEventPayload> {
    const events = [...this.uncommittedEvents];
    this.uncommittedEvents.length = 0;
    return events;
  }
}
```
