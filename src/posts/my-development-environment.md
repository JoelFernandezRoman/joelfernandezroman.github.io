---
title: "My Development Environment"
summary: "A small reproducible setup for switching between Python projects without losing the thread."
description: "How I use Git, Zsh, Python virtual environments, and unittest to switch between projects and pick up where I left off."
topics: ["Dev tools","Python","Notes"]
date: "2026-10-19"
pose: "coffee"
comment: "My dotfiles are mostly coffee rings."
---

My favorite part of a development environment is the first fifteen seconds after I open a project. I want to know which branch I’m on, what I changed yesterday, and the shortest path to a failing test.

## Start with the repository

I keep a short shell function for the first two questions. Here’s the version I use in Zsh.

```bash title=".zshrc"
where_was_i() {
  git status --short --branch || return
  git log -3 --oneline
  git diff --stat HEAD
}
```

The diff includes staged and unstaged changes to tracked files. The status line above it catches new files I haven’t added. Running this before opening the editor often reminds me of the exact experiment I abandoned the night before.

## Give each project its own Python

On a small Python project, I like the ordinary standard library tools. These commands assume the project includes a requirements file and uses unittest.

```bash title="Terminal"
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m unittest discover -s tests
```

Writing out the path feels repetitive. It pays for itself when I copy that last line into an editor task or a fresh terminal. Neither has to inherit the state of the shell that created the environment.

If the repository already has a lockfile and a documented command, I follow that instead. The important part is being able to run the same check as the next person.

## Leave a note

The last piece is almost embarrassingly low-tech. Before switching projects I write down the smallest next action. “Continue parser” is useless. “Run the empty-header test with a trailing carriage return” gets me back into the problem immediately.

That note has saved me more time than any prompt customization.

## References

1. [Git · Comparing changes with HEAD](https://git-scm.com/docs/git-diff)
2. [Python · Creating virtual environments](https://docs.python.org/3/library/venv.html)
3. [Python · Test discovery](https://docs.python.org/3/library/unittest.html#test-discovery)
