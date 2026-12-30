---
title: "Things I Wish I Knew About TypeScript"
summary: "Two small modeling choices that keep impossible UI states out of a component."
description: "Model a search UI with TypeScript discriminated unions. Catch missing states with strictNullChecks and handle empty results without type assertions."
topics: ["TypeScript","Architecture"]
date: "2026-11-25"
pose: "thinking"
comment: "Have you tried turning it off and on and off at the same time?"
---

Here’s a little puzzle. How many different screens can this component show?

```ts title="search.ts"
type Search = {
  loading: boolean
  error?: string
  results?: string[]
}
```

The designer drew four. An empty field, a spinner, a list, and an error. If you count the presence of each optional field as a yes or no, the type describes eight combinations. And that’s before asking what an empty string means.

## Give each screen a name

A discriminated union makes the transitions visible. Each member has a literal `kind` and carries just what that screen needs.

```ts title="search.ts"
type Search =
  | { kind: "idle" }
  | { kind: "loading"; query: string }
  | { kind: "ready"; results: string[] }
  | { kind: "failed"; message: string }

function label(state: Search): string {
  switch (state.kind) {
    case "idle": return "Search the archive"
    case "loading": return "Looking for " + state.query
    case "ready": return state.results.length + " matches"
    case "failed": return state.message
  }
}
```

Try adding a `refreshing` state that carries both the previous list and the new query. With `strictNullChecks` enabled, TypeScript points at the promised return type of `label`. There’s now a path through the function that falls off the end.

That's a useful place to be interrupted. Should the screen keep saying “8 matches” while the new query runs? The compiler has found an unanswered product question.

## Keep the evidence

I used to reach for a type assertion whenever the compiler couldn’t follow a check across a couple of lines. Now I try to keep the value and the fact I learned about it in the same scope.

```ts title="first-result.ts"
function firstResult(state: Search) {
  if (state.kind !== "ready") return "No results yet"
  return state.results[0] ?? "No matches"
}
```

The early return rules out three alternatives. The fallback handles an empty array. There’s no need to promise that the first item exists.

One last boundary still matters. These types describe data the program already trusts. An HTTP response can contain anything. I parse incoming data at the edge, then hand the component a value it can actually reason about.

## References

1. [TypeScript Handbook · Discriminated unions](https://www.typescriptlang.org/docs/handbook/2/narrowing.html#discriminated-unions)
2. [TypeScript · Strict null checks](https://www.typescriptlang.org/tsconfig/strictNullChecks.html)
