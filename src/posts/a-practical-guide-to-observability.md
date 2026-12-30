---
title: "A Practical Guide to Observability"
summary: "Start with a slow request, then decide which evidence would actually explain it."
description: "Compare two checkout traces to find a slow shipping request. See how spans, retry timings, logs, and metrics explain a spike in p95 latency."
topics: ["Infrastructure","Architecture"]
date: "2026-11-09"
pose: "book"
comment: "Averages are where my slowest requests go to hide."
---

Suppose the 95th percentile of checkout latency has jumped from 400 milliseconds to two seconds. CPU looks fine. The database dashboard looks fine. The page is still slow.

I like to work backward from one concrete question. **Where did a slow checkout spend the time that a fast one didn’t?**

## Draw the intervals

Here’s an illustrative trace of a single request. Each row is a span of work, with times relative to the start of checkout.

| Span | Start | End | Duration |
| --- | ---: | ---: | ---: |
| Checkout | 0 ms | 2,020 ms | 2,020 ms |
| Read basket | 10 ms | 50 ms | 40 ms |
| Check stock | 50 ms | 190 ms | 140 ms |
| Quote shipping | 50 ms | 1,980 ms | 1,930 ms |
| Save order | 1,980 ms | 2,010 ms | 30 ms |

The stock check and the shipping quote started together. Adding their durations would count some of the same time twice. Making the stock check instantaneous would save nothing on this request if checkout still had to wait for shipping.

Shipping is the obvious place to zoom in. A single span around the client call still leaves several possibilities. Did we wait for a connection? Did the first attempt fail? Was the server busy?

## Instrument one boundary at a time

I’d add a child span per shipping attempt, a way to distinguish the outcome of each one, and a measurement of time spent waiting for a connection. Then I’d compare a slow trace to a fast one on the same release.

```text title="Two example traces"
fast   acquire  2 ms   attempt 1  104 ms   OK
slow   acquire  3 ms   attempt 1  801 ms   timeout
                       backoff   1000 ms
                       attempt 2  126 ms   OK
```

Now the interesting question is why the first attempt takes more than 800 ms often enough to move the percentile. Reducing the backoff would change the graph. It might also increase load on an already struggling service.

## Keep the useful identifiers

I want a trace ID in structured logs so I can find the events for this particular request. For metrics I want a small set of dimensions such as route template, region, release, and outcome. A unique trace ID as a metric label would create a new series for every trace.

> When I review an instrumentation change, I ask someone to describe a failure they could distinguish tomorrow that they couldn't distinguish yesterday.

Finally I look at the whole population again. A trace is an explanation for one request. To see how widespread that explanation is, I graph the fraction of checkouts with a second shipping attempt alongside the latency distribution.

## References

1. [OpenTelemetry · Traces and spans](https://opentelemetry.io/docs/concepts/signals/traces/)
2. [OpenTelemetry · Metrics and dimensions](https://opentelemetry.io/docs/concepts/signals/metrics/)
