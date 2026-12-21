---
titulo: project-starter
rol: Design, specification, and build leadership with Claude Code
resumen: Generator that creates Claude Code–ready projects sized to their complexity, with built-in goldfish review and drift detection against the template.
---

## Problem
Every new project with Claude Code meant rebuilding the same context structure (CLAUDE.md, spec, plan, rules, and review) by hand, with no way to know which version each project was using.

## Approach (key decisions and why)
- A generator instead of cloning per project: no leftover history or files, and every project can be compared against the current version.
- A layered template by Tier: a change is made once, and each project gets only what its complexity justifies.
- Goldfish review as skills with isolated context, with no external dependencies.
- A plain-text lock with hashes, to detect drift without jq or Python.
- Deliberately deferred to v0.2: the Claude Code sandbox (it changes the contract and needs testing on WSL2) and a mode to accept changes from `starter-diff` (it would write to the lock and needs safe-write tests). v0.1 only reports and suggests the lock line to edit.

## Solution
- `bin/new-project`: generates Tier 0 to 3 projects, validates everything before writing, builds in a temporary directory, moves it with `mv -T`, and makes the first commit. It leaves `.claude/starter.lock` with the version, the starter commit, and hashes.
- Layers: a `goldfish-revisor` subagent (read-only, without `CLAUDE.md`); `/hito`, `/revisar-diff`, `/cierre-hito`, `/bitacora`, and `/revisar-diseno` skills; PRD and ADR in `t2`; CHANGELOG and governance in `t3`.
- `nextjs` (Next.js 16), `supabase` (CLI v3), and `odoo-addon` (Odoo 19.0 and 20.0) profiles: each with a rule that Claude loads only when it touches files of that stack.
- `bin/starter-diff`: compares a project with the current starter across 11 states, without writing anything, and prints the lock line to edit.
- Release: README (in Spanish, with an English summary), MIT license, `0.1.0` CHANGELOG, and tag [`v0.1.0`](https://github.com/jadriangz/project-starter/tree/v0.1.0).

## How Claude Code was used
Planning in the Project Studio (Tier classification and Dossier). Built with light Elephant/Goldfish: goldfish review of the contract and of each milestone's diff.
- **Delegated to Claude Code:** implementation, tests, fixtures, and the goldfish reviews.
- **Human decision and verification:** classification and scope, the answer to every open question, approval of each plan before writing code, manual tests on a generated project (`/memory` and loading of the Next.js rule), and the release.
- In Milestone 2, a spike with canaries verified isolation before writing the skills: one in the chat (`context: fork`), one in `CLAUDE.md` (`omitClaudeMd`), and one in the agent (`agent:`).
- Before release, a goldfish that saw only the README and the repo tree had to explain the starter; whatever it could not work out was fixed.

## Results
- Offline generation (`unshare -rn`): 0.10 s (Tier 0), 0.18 s (Tier 1), 0.21 s (Tiers 2 and 3), each project with 1 commit and no drift in `starter-diff`.
- Smoke: 178 checks green in 6 s (Ubuntu 24.04.5 on WSL2), with stack combinations and a deliberately tampered project that triggers all 11 `starter-diff` states. Two deliberate mutations make the smoke test fail.
- Skills tested on fixtures with seeded defects: `/revisar-diff` found the defect, `/revisar-diseno` listed both omissions, `/cierre-hito` did not commit, and `/bitacora` left out names in anonymized mode.
- Goldfish reviews: the contract review found 35 findings (7 high) and, once fixed, the second found 0 high; the diffs of milestones 1 to 3 had 0 high and every finding was applied.
- Before release: gitleaks 8.30.1 found nothing across the full history (9 commits, up to `798ed25`) and the tree, plus a grep for paths and emails; a clean clone following only the README exits with code 0, 1 commit, and a clean tree.

## Lessons learned
- A wildcard in `allowed-tools` pre-approves more than it seems: with `Bash(sed -n *)` and `Bash(git diff *)`, Claude ran `sed -n -i` (which truncated a file) and `git diff --output` (which created another) without asking. The skills moved to exact rules, and a smoke rule forbids the `*`.
- The current documentation had changed more than expected: Supabase CLI v3 (Nov 2, 2026) became local by default, and Odoo 20 moved permissions from `ir.model.access.csv` to `ir.access.csv`. A rule written from memory would have been wrong; reading the page before each bullet is what makes a profile reliable.
- The README's "to try it" instructions failed on a real machine: a temporary directory falls outside the `includeIf` rules and the first commit fails without a global identity. The smoke test missed it because it brings its own identity; following the README with a temporary `HOME` caught it.
- `includeIf gitdir:` rules are only evaluated inside a repo, so an identity check from the parent folder does not see them.
- A `Read` deny also blocks editing or creating the file: Claude cannot maintain `.env.example` with the current deny.
- A "read-only" test based on file names and `git status` does not catch the rewrite of an already modified file; content must be compared.
- One canary per context source is the cheapest way to test a subagent's isolation.
