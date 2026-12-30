---
title: "Why I Keep Coming Back to the Terminal"
summary: "An argument for keeping a few useful questions in plain text."
description: "Find files that often change together using git log --full-diff and a short shell pipeline. See how I save the question alongside the command."
topics: ["Dev tools","Notes"]
date: "2026-12-08"
pose: "terminal"
comment: "I’m just here for the tab completion."
---

There’s a file on my desktop called `questions.sh`. It’s a terrible shell script. Running the whole thing would produce several thousand lines of unrelated output, and half of it needs a directory that no longer exists.

It’s also the first file I look for when I’m setting up a new machine.

## A question I keep asking

When a component changes underneath me for the third time in a week, I want to know what else keeps changing with it. My first pass is to read the recent commits that touched the component.

```bash title="Terminal"
git log -10 --oneline -- src/editor
```

There’s a subtle trap here. If I add `--name-only` to this command, the path at the end also limits the filenames Git shows me. I’m interested in the files *outside* that path. The flag I always forget is `--full-diff`.

```bash title="Terminal"
git log -10 --format= --name-only --full-diff -- src/editor |
  grep -v '^src/editor/' |
  grep -v '^$' |
  sort | uniq -c | sort -rn
```

That gives me a rough list, ordered by how often each path appears. If the first two results are a lockfile and a generated snapshot, fine. If the third one is a little parser in a completely different package, I’ve got something to read before I change a public type.

## Save the question with the command

I used to turn every useful pipeline into a shell alias. I’d give it a clever two-letter name, use it twice, and forget what it meant. Now I put the question in a comment immediately above the pipeline.

```bash title="questions.sh"
# Which files changed alongside the editor in the last ten commits?
# Look for a coupling that isn't obvious from the imports.
```

A month later I search for “alongside”. I change the path, maybe take the last fifty commits instead of ten, and run it again. The edit is part of the attraction. I can see exactly which assumptions I made the last time.

When I need to browse the resulting diff, I’ll happily go back to a graphical editor. By then I know what I’m looking for.

## References

1. [Git · Log options and full diffs](https://git-scm.com/docs/git-log#Documentation/git-log.txt---full-diff)
