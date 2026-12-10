---
title: "15 Git Commands Every Developer Should Know (2026 Guide)"
slug: "15-git-commands-every-developer-should-know"
description: "15 essential Git commands and workflows every developer needs: status, switch, restore, rebase, cherry-pick, bisect, reflog, and safe force-pushing, with real terminal output and common traps."
excerpt: "Most Git cheat sheets list git init, add, commit, push and stop. This guide walks through the 15 commands you actually use on real projects — including undoing mistakes safely with restore, reflog, and --force-with-lease."
author: "Veeresh Bashetti"
date: "2026-12-10"
lastModified: "2026-12-10"
category: "tech"
tag: "git"
emoji: "🌿"
gradient: "from-[#0D1321] to-[#1D2D50]"
readingTime: "13 min read"
meta: "13 min read · 10 December 2026 · Tested on Git 2.47+, sources linked"
featured: true
image: "https://cdn.jsdelivr.net/gh/Veeresh36/bog_images@main/15-git-commands-every-developer-should-know.webp"
imageAlt: "15 Git commands every developer should know: branching, merging, terminal workflow, and version control commit graph"
authorUrl: "https://www.veereshbashetti.com/about"
canonicalUrl: "https://www.veereshbashetti.com/blog/15-git-commands-every-developer-should-know"

tags:
  - Git
  - Version Control
  - GitHub
  - Developer Tools
  - Web Development
  - Learn to Code
  - 2026

seo:
  title: "15 Git Commands Every Developer Should Know (2026 Guide)"
  description: "Master the 15 Git commands developers use daily: switch, restore, rebase, stash, cherry-pick, bisect, reflog, and safe force-pushing with examples."
  focusKeyword: "git commands every developer should know"
  keywords:
    - git commands every developer should know
    - git workflow for beginners
    - git switch vs git checkout
    - git restore vs git reset
    - git rebase vs git merge
    - git reflog recover deleted commit
    - git force with lease
    - git cherry pick example
    - git bisect debugging
    - git cheat sheet 2026
  robots: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
  canonical: "https://www.veereshbashetti.com/blog/15-git-commands-every-developer-should-know"
  locale: "en_IN"
  inLanguage: "en-IN"
  articleSection: "Technology"
  publishedTime: "2026-12-10T00:00:00+05:30"
  modifiedTime: "2026-12-10T00:00:00+05:30"
  og:
    type: "article"
    siteName: "Veeresh Bashetti"
    title: "15 Git Commands Every Developer Should Know (2026 Guide)"
    description: "15 practical Git commands with real terminal output, common traps, and a clear learning order for beginner and working developers."
    image: "https://cdn.jsdelivr.net/gh/Veeresh36/bog_images@main/15-git-commands-every-developer-should-know.webp"
    imageAlt: "Git branching diagram and terminal workflow for developers"
    url: "https://www.veereshbashetti.com/blog/15-git-commands-every-developer-should-know"
  twitter:
    card: "summary_large_image"
    title: "15 Git Commands Every Developer Should Know (2026 Guide)"
    description: "Beyond add, commit, push: 15 Git commands you actually need on team projects, with traps and recovery steps."
    image: "https://cdn.jsdelivr.net/gh/Veeresh36/bog_images@main/15-git-commands-every-developer-should-know.webp"
    imageAlt: "Git branching diagram and terminal workflow for developers"
  schema:
    types:
      - Article
      - FAQPage
      - BreadcrumbList
    articleType: "TechArticle"
    about:
      - "Git"
      - "Version Control"

takeaways:
  - "Use git switch and git restore instead of overloading git checkout for everything — they are clearer and harder to misuse."
  - "Never run git push --force on a shared branch without --force-with-lease, which refuses to overwrite commits you haven't fetched yet."
  - "git reflog is your safety net: almost every local commit you thought you lost to a bad reset or rebase can be recovered within 30–90 days."
  - "Stage changes deliberately with git add -p so debug console.log lines and unrelated edits never sneak into a clean feature commit."
  - "Learn Git in layers: daily basics first, then branching/merging, then recovery tools (restore, reset, reflog), and finally team history tools (rebase, cherry-pick, bisect)."

faqs:
  - q: "Should I use git switch or git checkout?"
    a: "Use git switch for changing or creating branches and git restore for discarding file changes. Git 2.23 introduced both commands specifically to split git checkout's overloaded behavior into two safer, clearer tools. git checkout still works for backwards compatibility, so you will see it in older tutorials, but switch and restore are easier to remember and less error-prone."
  - q: "What is the difference between git merge and git rebase?"
    a: "git merge combines two branches by creating a new merge commit, preserving the exact branching history. git rebase replays your feature branch commits on top of the latest target branch (like main), creating a clean linear history. A good rule of thumb: rebase your own local feature branch to stay up to date with main, and merge (or squash-merge) via Pull Request when combining into shared branches."
  - q: "Can I recover commits after running git reset --hard?"
    a: "Usually yes, as long as the commits were actually committed at some point and haven't been garbage-collected yet (Git keeps reflog entries for 30 to 90 days by default). Run git reflog to find the commit hash from before the reset, then run git switch -c recovery-branch <hash> or git reset --hard <hash> to bring it back."
  - q: "Why is git push --force-with-lease safer than git push --force?"
    a: "git push --force blindly overwrites the remote branch with your local history, even if a teammate pushed new commits after your last pull. git push --force-with-lease checks that the remote branch still matches what you last fetched; if someone else pushed in the meantime, the push is rejected so you don't accidentally wipe their work."
  - q: "How do I stop Git from tracking a file I already committed, like .env?"
    a: "Adding a file to .gitignore only ignores untracked files. If .env was already committed, remove it from Git's index without deleting it from your disk using git rm --cached .env, add .env to .gitignore, and commit that change. Note that the old values still exist in Git history, so rotate any exposed API keys or secrets immediately."
---

# 15 Git Commands Every Developer Should Know (2026 Guide)

**Published:** December 10, 2026 · **13 min read** · By [Veeresh Bashetti](https://www.veereshbashetti.com/about)

---

## Why Most Git Cheat Sheets Fail You on Day One of a Real Job

Every beginner tutorial teaches the same four commands:

```bash
git add .
git commit -m "update"
git push origin main
```

That works fine when you are building a solo college project. Then you join a team, open a Pull Request, pull `main` with three merge conflicts, accidentally commit a `.env` file, or run `git reset --hard` on the wrong branch — and suddenly none of those four commands help.

When I started working on production Django and React projects, I realized that **90% of day-to-day Git stress comes from not knowing a handful of targeted commands** — especially the ones that inspect state before you act, undo mistakes cleanly, and keep team history readable.

This guide covers the **15 Git commands** worth knowing by heart, grouped by what you are actually trying to do, with real terminal output and the exact traps to avoid.

---

## Quick Reference: The 15 Commands

| # | Command | What It Does | When You Need It |
|---|---|---|---|
| 1 | `git status -sb` | Compact working tree & branch status | Before every commit or switch |
| 2 | `git diff` / `git diff --staged` | Inspect unstaged vs staged line changes | Catching debug code before committing |
| 3 | `git add -p` | Interactive hunk-by-hunk staging | Splitting messy edits into clean commits |
| 4 | `git switch` / `git switch -c` | Switch or create branches safely | Every feature or bugfix |
| 5 | `git restore` | Discard working tree changes or unstage | Undoing edits without `checkout` |
| 6 | `git log --oneline --graph --decorate` | Visual commit history in terminal | Understanding branches & merges |
| 7 | `git fetch --prune` | Download remote updates without merging | Checking what changed on `origin` |
| 8 | `git pull --rebase` | Update current branch with linear history | Syncing with `main` before pushing |
| 9 | `git stash -u` | Temporarily shelve uncommitted work | Switching branches mid-task |
| 10 | `git commit --amend` | Fix the last commit message or contents | Forgot a file or typo in last commit |
| 11 | `git reset --soft` / `--mixed` / `--hard` | Move branch pointer back | Undoing local commits |
| 12 | `git revert` | Create a new commit that undoes an old one | Safely undoing commits already pushed |
| 13 | `git cherry-pick` | Copy a specific commit to current branch | Applying a hotfix to release branch |
| 14 | `git bisect` | Binary search for the bug-introducing commit | Finding when a feature broke |
| 15 | `git reflog` + `--force-with-lease` | Recover "lost" commits & push rebased branches safely | Emergency recovery & clean PRs |

---

## Group 1: Inspecting & Staging Cleanly

### 1. `git status -sb`

Plain `git status` prints a wall of helpful hints you stop reading after week two. Adding `-sb` (short + branch) gives you the exact branch tracking state and file flags in a few lines.

```bash
$ git status -sb
## feat/user-auth...origin/feat/user-auth [ahead 1]
 M src/pages/Login.jsx
?? src/utils/token.js
```

- `M` in the second column = modified, not staged yet.
- `M` in the first column = staged and ready to commit.
- `??` = untracked file.
- `[ahead 1]` = you have 1 local commit not pushed yet.

### 2. `git diff` and `git diff --staged`

Never commit blindly with `git add . && git commit`. Run `git diff` to inspect unstaged changes, and `git diff --staged` (or `--cached`) right before `git commit` to verify exactly what is going into the snapshot.

```bash
$ git diff --staged --stat
 src/pages/Login.jsx | 18 +++++++++++++-----
 src/utils/token.js  | 24 ++++++++++++++++++++++++
 2 files changed, 37 insertions(+), 5 deletions(-)
```

**Trap to avoid:** `git diff` does **not** show newly created untracked files (`??`). Always check `git status -sb` alongside `git diff`.

### 3. `git add -p` (Patch Staging)

If you fixed a bug in `api.js` and also left two `console.log` statements or an unrelated formatting tweak in the same file, `git add -p` lets you stage **individual hunks** instead of the whole file.

```bash
$ git add -p src/api.js
@@ -42,6 +42,7 @@ export async function fetchPosts() {
+  console.log("debugging response");
   const res = await fetch("/api/posts");
(1/2) Stage this hunk [y,n,q,a,d,j,J,g,/,s,e,?]? n
```

Press `y` to stage a hunk, `n` to skip it, `s` to split a large hunk into smaller pieces, or `q` to quit. Your commits become smaller, easier to review, and trivial to revert if needed.

---

## Group 2: Branching & Navigating History

### 4. `git switch` and `git switch -c`

Introduced in Git 2.23, `git switch` replaces `git checkout` for branch operations so you never accidentally overwrite a file when you meant to switch branches.

```bash
# Switch to an existing branch
$ git switch main

# Create and switch to a new branch
$ git switch -c fix/navbar-overflow
Switched to a new branch 'fix/navbar-overflow'
```

### 5. `git restore`

The other half of the `git checkout` split. Use `git restore` to discard local edits or unstage files:

```bash
# Discard uncommitted changes in a file (CAREFUL: cannot be undone)
$ git restore src/App.jsx

# Unstage a file you added by mistake (keeps your edits on disk)
$ git restore --staged .env
```

**Rule of thumb:** `switch` moves between branches; `restore` resets files.

### 6. `git log --oneline --graph --decorate`

Reading `git log` without flags is slow. This compact view shows commit hashes, branch pointers, and merge topology at a glance:

```bash
$ git log --oneline --graph --decorate -n 6
* 7f9e2d1 (HEAD -> main, origin/main) feat: add search shortcut
*   3a8c104 Merge pull request #42 from Veeresh36/fix/sitemap
|\
| * 91b4e22 fix: normalize trailing slash in sitemap
|/
* c7d8fcf Add descriptive alt attributes to post thumbnails
```

Pro tip: save this as a Git alias once and use `git lg` forever:

```bash
git config --global alias.lg "log --oneline --graph --decorate --all"
```

---

## Group 3: Syncing With Remotes

### 7. `git fetch --prune`

`git pull` downloads changes **and** immediately tries to merge them into your current branch. `git fetch --prune` is read-only for your working files — it updates your `origin/*` tracking refs and cleans up references to remote branches that were already deleted after PR merges.

```bash
$ git fetch --prune
From https://github.com/Veeresh36/veeresh-blog
 - [deleted]         (none)     -> origin/fix/old-header
   c7d8fcf..7f9e2d1  main       -> origin/main
```

### 8. `git pull --rebase`

When you and a teammate both commit to the same branch, a plain `git pull` creates an extra `"Merge branch 'main' of ..."` commit that clutters history. `git pull --rebase` temporarily sets your local commits aside, applies the remote commits, and replays yours cleanly on top.

```bash
$ git pull --rebase origin main
Successfully rebased and updated refs/heads/feat/search.
```

**Trap to avoid:** Only rebase commits that haven't been shared with others yet, or on your own feature branch.

### 9. `git stash -u`

Halfway through a feature, someone asks you to check a bug on `main`. You aren't ready to commit broken code, so stash it — including untracked files (`-u`):

```bash
# Save tracked + untracked changes with a clear label
$ git stash push -u -m "wip: pagination filter"

# Switch, fix the bug, come back, and restore your work
$ git switch feat/pagination
$ git stash pop
```

**Trap to avoid:** Plain `git stash` ignores new untracked files! Always include `-u` if you created new files.

---

## Group 4: Fixing & Undoing Mistakes

### 10. `git commit --amend`

Just ran `git commit` and realized you had a typo in the message or forgot to stage one file?

```bash
# Add the forgotten file and fold it into the previous commit
$ git add src/styles.css
$ git commit --amend --no-edit

# Or just fix the commit message
$ git commit --amend -m "fix: handle empty search query"
```

**Rule:** Never `--amend` a commit you already pushed to a shared branch — amending rewrites the commit hash.

### 11. `git reset` (`--soft`, `--mixed`, `--hard`)

`git reset` moves your current branch pointer backward. The flag controls what happens to your staging area and working files:

| Flag | Branch Pointer | Staging Area | Working Files | Safe? |
|---|---|---|---|---|
| `--soft HEAD~1` | Moves back 1 | Keeps changes staged | Keeps edits | Very safe |
| `--mixed HEAD~1` (default) | Moves back 1 | Unstages changes | Keeps edits | Safe |
| `--hard HEAD~1` | Moves back 1 | Clears staging | **Deletes uncommitted edits** | Destructive |

```bash
# Undo last commit, keep all edits staged so you can split or edit them
$ git reset --soft HEAD~1
```

### 12. `git revert`

If a bad commit is **already pushed to `main`**, never use `git reset` to erase it — that rewrites shared history. Instead, `git revert` creates a brand-new commit that applies the exact opposite changes:

```bash
$ git revert 91b4e22
[main 4d2a19e] Revert "fix: normalize trailing slash in sitemap"
```

It is completely safe for shared branches and leaves a clear audit trail.

---

## Group 5: Advanced Team & Debugging Tools

### 13. `git cherry-pick`

Need one specific bugfix commit from another branch without merging the entire unfinished feature branch? Copy just that commit:

```bash
$ git switch main
$ git cherry-pick 91b4e22
[main e81c30a] fix: normalize trailing slash in sitemap
```

### 14. `git bisect`

Something broke between last week's release and today, and there are 60 commits in between. Instead of checking commits one by one, `git bisect` does a **binary search** (finding the culprit in ~6 steps):

```bash
$ git bisect start
$ git bisect bad                 # current commit is broken
$ git bisect good v1.4.0         # this tag worked fine
# Git checks out the midpoint commit; test it, then tell Git:
$ git bisect good                # or: git bisect bad
# Repeat until Git prints the exact commit hash that introduced the bug
$ git bisect reset               # return to your original branch
```

### 15. `git reflog` + `git push --force-with-lease`

These two belong together as your **safety net**:

**`git reflog`** records every movement of `HEAD` on your machine, even after `git reset --hard` or a bad rebase:

```bash
$ git reflog -n 5
4d2a19e (HEAD -> main) HEAD@{0}: reset: moving to HEAD~1
91b4e22 HEAD@{1}: commit: fix: normalize trailing slash
```

Lost a commit? Grab its hash (`91b4e22`) and recover it immediately:

```bash
$ git switch -c recovered-work 91b4e22
```

**`git push --force-with-lease`** is how you push a rebased or amended feature branch without risking a teammate's work:

```bash
$ git push --force-with-lease origin feat/user-auth
```

Unlike `--force`, `--force-with-lease` aborts if anyone else pushed new commits to `origin/feat/user-auth` since your last `git fetch`.

---

## Recommended Learning Order

Don't try to memorize all 15 commands in one sitting. Learn them in this order:

1. **Week 1 (Daily hygiene):** `git status -sb`, `git diff --staged`, `git add -p`, `git switch -c`
2. **Week 2 (Clean syncing):** `git fetch --prune`, `git pull --rebase`, `git stash -u`, `git log --oneline --graph --decorate`
3. **Week 3 (Safe recovery):** `git restore`, `git commit --amend`, `git reset --soft`, `git revert`
4. **Week 4 (Team & debugging):** `git cherry-pick`, `git bisect`, `git reflog`, `git push --force-with-lease`

---

## Sources & Official Docs

- [Pro Git Book (Official, Free)](https://git-scm.com/book/en/v2)
- [Git Reference Manual — `git switch`](https://git-scm.com/docs/git-switch)
- [Git Reference Manual — `git restore`](https://git-scm.com/docs/git-restore)
- [Git Reference Manual — `git reflog`](https://git-scm.com/docs/git-reflog)
