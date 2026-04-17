# Puzzle Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and deploy puzzles.postquantum.space with 12 interactive puzzles for kids aged 8 and 12.

**Architecture:** Static site with ES modules. Each puzzle is a self-contained module exporting metadata, logic functions (TDD-tested), and a render function. Shell app handles hash-based navigation between card grid home and individual puzzles. Deployed as Docker container on fly.io.

**Tech Stack:** Vanilla JS (ES modules), CSS, vitest, Node.js static file server, Docker + fly.io.

**Security note:** All puzzle render functions use controlled template literals with no user input. All content is developer-authored. No sanitization needed.

---

## Priority Phases

- **Phase 1 (core):** Tasks 1-9 — scaffolding + 6 puzzles + deploy
- **Phase 2 (more games):** Tasks 10-12 — 3 more puzzles
- **Phase 3 (complete):** Tasks 13-15 — final 3 puzzles + redeploy

## Dependencies

```
Task 1 (scaffolding) → all others
Task 2 (fractions)   → Task 4 (fraction potion)
Task 3 (solver)      → Tasks 10, 14 (chopsticks, fox & goose)
Tasks 4-15 otherwise independent and parallelizable.
```

## Design Tokens (all puzzles share)

```
--bg: #f5f0e8, --surface: #ffffff, --text: #2d2d2d, --text-dim: #777
--star-on: #f4b400, --star-off: #ddd, --radius: 12px
```

Gender-neutral language throughout (they/them, names like Alex, Sam, Riley).

## Puzzle Module Pattern

Every puzzle exports: `meta` (id, title, difficulty, type, description, icon, color), logic functions (testable), and `render(container)`.

---

## Task 1: Project Scaffolding & Shell

See spec for full file structure. Creates: package.json, vitest.config.js, server.js, Dockerfile, fly.toml, .dockerignore, index.html, css/style.css, js/app.js.

Full code for all files is in the spec document at `docs/superpowers/specs/2026-04-17-puzzle-website-design.md`. The implementation agent should follow the module pattern described there.

Key files to create:

- [ ] **Step 1:** Create package.json (type: module, vitest devDep, scripts: start/test/test:watch)
- [ ] **Step 2:** Create vitest.config.js, server.js (static file server ~25 lines)
- [ ] **Step 3:** Create Dockerfile (node:20-slim, copy files, expose 3000), fly.toml (app puzzles-postquantum, lhr region, 256mb), .dockerignore
- [ ] **Step 4:** Create index.html shell with #app, #header, #home (card-grid), #puzzle-container
- [ ] **Step 5:** Create css/style.css with all shared styles (card grid, puzzle container, buttons, game grid, responsive)
- [ ] **Step 6:** Create js/app.js — imports all puzzle modules, renders card grid from meta, hash-based routing (#puzzle/id), back button
- [ ] **Step 7:** npm install, verify server starts, page loads
- [ ] **Step 8:** git init && commit

---

## Task 2: Fraction Math Library (TDD)

- [ ] **Step 1:** Write tests/fractions.test.js — test frac(), simplify(), add(), equals(), compare(), toString()
- [ ] **Step 2:** Verify tests fail
- [ ] **Step 3:** Write js/lib/fractions.js — gcd helper, all exported functions
- [ ] **Step 4:** Verify tests pass
- [ ] **Step 5:** Commit

---

## Task 3: Game Solver (TDD)

Generic memoized minimax. Used by chopsticks, circle of pennies, fox & goose.

- [ ] **Step 1:** Write tests/solver.test.js — test with "Countdown" game (subtract 1 or 2, take last wins)
- [ ] **Step 2:** Verify tests fail
- [ ] **Step 3:** Write js/lib/solver.js — createSolver({getKey, getMoves, applyMove, isTerminal, evaluate}) returns {bestMove, evaluate, cacheSize}
- [ ] **Step 4:** Verify tests pass
- [ ] **Step 5:** Commit

---

## Task 4: Fraction Potion (TDD + UI)

Depends on Task 2.

- [ ] **Step 1:** Write tests — checkSolution() returns 'exact'/'over'/'under', LEVELS has 10+ solvable levels
- [ ] **Step 2:** Verify tests fail
- [ ] **Step 3:** Write logic + 10 levels + render function (cauldron with fill level, tappable cups, level progression)
- [ ] **Step 4:** Verify tests pass
- [ ] **Step 5:** Browser test, commit

---

## Task 5: Lights Out (TDD + UI)

- [ ] **Step 1:** Write tests — createBoard(), toggle(), isSolved(), LEVELS (10 levels, each solvable)
- [ ] **Step 2:** Verify tests fail
- [ ] **Step 3:** Write logic + 10 levels (defined by generating moves) + render (grid of toggleable cells, move counter, par, stars)
- [ ] **Step 4:** Verify tests pass
- [ ] **Step 5:** Browser test, commit

---

## Task 6: Nim (TDD + UI)

- [ ] **Step 1:** Write tests — nimSum(), bestMove(), getValidMoves(), applyMove(), isGameOver(), CONFIGS
- [ ] **Step 2:** Verify tests fail
- [ ] **Step 3:** Write logic (XOR strategy AI) + 4 configs + render (rows of gems, select row then count, AI delay)
- [ ] **Step 4:** Verify tests pass
- [ ] **Step 5:** Browser test, commit

---

## Task 7: Colored Socks (Reveal)

No tests. Interactive reveal puzzle.

- [ ] **Step 1:** Write js/puzzles/colored-socks.js — shuffled drawer, tap to grab (shown as silhouettes), match detection, pigeonhole principle explanation
- [ ] **Step 2:** Browser test, commit

---

## Task 8: Al's Allowance (Reveal)

No tests. Interactive reveal puzzle. Name: "Alex's Allowance" (gender-neutral).

- [ ] **Step 1:** Write js/puzzles/als-allowance.js — day slider, daily amount (2^(day-1) pennies), cumulative total, exponential growth visualization, reveal
- [ ] **Step 2:** Browser test, commit

---

## Task 9: Deploy Phase 1

- [ ] **Step 1:** Run full test suite, verify all pass
- [ ] **Step 2:** Docker build + test locally
- [ ] **Step 3:** fly apps create + fly deploy
- [ ] **Step 4:** fly certs create puzzles.postquantum.space, add CNAME
- [ ] **Step 5:** Verify live site

---

## Task 10: Chopsticks (TDD + UI)

Depends on Task 3.

- [ ] **Step 1:** Write tests — createState(), normalizeHands(), getValidMoves() (taps + splits), applyMove(), isGameOver(), getWinner(), stateKey()
- [ ] **Step 2:** Verify tests fail
- [ ] **Step 3:** Write logic (standard rules + state normalization) + render (emoji hands, tap-to-select, split button, minimax AI via solver)
- [ ] **Step 4:** Verify tests pass
- [ ] **Step 5:** Browser test, commit

---

## Task 11: Rush Hour (TDD + UI)

- [ ] **Step 1:** Write tests — createBoard(), isSolved(), getValidMoves(), applyMove(), LEVELS (10+, each has target car, none pre-solved)
- [ ] **Step 2:** Verify tests fail
- [ ] **Step 3:** Write logic + 10 levels (6x6 grid, cars with id/row/col/len/dir/isTarget) + render (colored cars, click-to-select + arrow keys to slide, move counter, level selector)
- [ ] **Step 4:** Verify tests pass
- [ ] **Step 5:** Browser test, commit

---

## Task 12: Cutting the Pie (TDD + UI)

- [ ] **Step 1:** Write tests — maxRegions(), countIntersections(), countRegions()
- [ ] **Step 2:** Verify tests fail
- [ ] **Step 3:** Write logic + render (SVG circle, click edge points to draw lines, piece counter, formula reveal after 3+ cuts)
- [ ] **Step 4:** Verify tests pass
- [ ] **Step 5:** Browser test, commit

---

## Task 13: Circle of Pennies (TDD + UI)

Depends on Task 3.

- [ ] **Step 1:** Write tests — createState(), getValidMoves() (singles + adjacent pairs), applyMove(), isGameOver(), aiMove()
- [ ] **Step 2:** Verify tests fail
- [ ] **Step 3:** Write logic + render (SVG coin circle, tap to select 1-2 adjacent, AI via minimax solver, configurable size 6-12)
- [ ] **Step 4:** Verify tests pass
- [ ] **Step 5:** Browser test, commit

---

## Task 14: Fox and Goose (TDD + UI)

Depends on Task 3.

- [ ] **Step 1:** Write tests — BOARD adjacency (undirected), createState(), getValidMoves(), applyMove(), checkGameOver()
- [ ] **Step 2:** Verify tests fail
- [ ] **Step 3:** Write logic (cross-shaped 33-node grid, orthogonal moves, fox catches goose or goose reaches top row) + render (grid of nodes, role chooser, minimax AI)
- [ ] **Step 4:** Verify tests pass
- [ ] **Step 5:** Browser test, commit

---

## Task 15: Remaining Reveal Puzzles + Final Deploy

- [ ] **Step 1:** Write js/puzzles/bicycles-and-fly.js — puzzle statement, animation of cyclists + fly, reveal (15 miles, von Neumann anecdote)
- [ ] **Step 2:** Write js/puzzles/round-trip.js — puzzle statement, speed slider showing actual average, reveal (impossible, needs infinite speed)
- [ ] **Step 3:** Commit both
- [ ] **Step 4:** Full test suite pass
- [ ] **Step 5:** fly deploy, verify all 12 puzzles live
- [ ] **Step 6:** Final commit
