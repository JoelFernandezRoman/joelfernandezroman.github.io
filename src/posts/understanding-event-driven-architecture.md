---
title: "Understanding Event-Driven Architecture"
summary: "What happens in the gap between a database commit and publishing an event?"
description: "Follow a bookshop order through two crashes to see how a transactional outbox prevents lost events and how consumers handle duplicate deliveries."
topics: ["Architecture","Infrastructure"]
date: "2026-09-11"
pose: "thinking"
comment: "Did the message get lost, or did I just hear it twice?"
---

A bookshop accepts an order. The database commits the order and the application publishes an `OrderPlaced` event. Two consumers pick it up. One sends a receipt, the other prepares a packing slip.

That’s the diagram I usually see. Here’s the part I usually draw in the margin. **What happens if the application stops after the commit and before the publish?**

## Put the work somewhere durable

Publishing first just moves the problem. A consumer might prepare a packing slip for an order that never commits. If the orders and an outbox live in the same transactional database, we can record both intentions together.

```sql title="place-order.sql"
BEGIN;

INSERT INTO orders (id, status)
VALUES (42, 'placed');

INSERT INTO outbox (event_id, kind, order_id)
VALUES ('evt-82', 'OrderPlaced', 42);

COMMIT;
```

A separate worker reads pending rows, publishes them, waits for acknowledgment, then marks them as sent. If the application exits after the commit, the row is still there for the worker.

## Walk through the second crash

Suppose the broker accepts `evt-82` and the worker exits immediately afterward. The outbox still says pending. The next worker publishes it again.

| Failure point | Durable state | Next step |
| --- | --- | --- |
| Before commit | Neither row | Retry the order with the same ID |
| After commit | Both rows | Publish the pending event |
| After broker acknowledgment | Pending row, event accepted | Be prepared for a duplicate |

The packing service can use a unique constraint on `order_id` if there’s only ever one slip per order. For workflows where several events legitimately affect one order, a processed-event table keyed by consumer and event ID is a better fit. The record and the local update have to commit together.

Sending a receipt adds an external effect. A local transaction can’t cover an email provider. If the provider accepts an idempotency key, use a stable identifier for that particular receipt on every retry. Otherwise, decide how you’ll reconcile uncertain deliveries.

## Decide whether the split earns its keep

I’d keep the order and its inventory reservation together if the customer needs a definitive answer before checkout finishes. Printing the packing slip can wait. A useful design question is which answers the customer has already been promised when the page says “thank you”.

## References

1. [AWS Prescriptive Guidance · Transactional outbox pattern](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html)
