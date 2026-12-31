# SudokuKit — The Morning Puzzle, Done Properly

A beautiful newspaper-style Sudoku in one self-contained page. Coffee first, then one honest grid.

**Live:** https://abhiramunni.github.io/sudokukit/

## What it does

- **Four difficulties** — Easy (~42 numbers given), Medium (~34), Hard (~28), Expert (~24). Every puzzle is generated fresh on your device and verified to have **exactly one solution**.
- **Daily puzzle** — one Medium grid generated from today's date, so everyone gets the identical puzzle today. Solve it to build your day streak.
- **Pencil notes** — candidate marks per cell; placing a correct number auto-cleans matching notes in its row, column and box.
- **Gentle hints** — reveal one cell with an explanation of where to look, counted honestly in your result.
- **Timer, mistakes, pause** — pause hides the grid so the clock stays honest.
- **Undo, erase, check, restart** — check counts wrong cells; restart keeps the same puzzle with a clean slate.
- **Solving ledger** — played, solved, solve rate, day streak, best time per difficulty, today's Daily status.
- **Six technique cards** — scanning, naked/hidden singles, naked pairs, pointing pairs, fullest lines.
- **Keyboard play** — `1`–`9` place, arrows move, `N` notes, `H` hint, `P` pause, Backspace erases.
- **Copy result & print** — share your time, or print a clean paper copy.
- **Saved automatically** — your half-finished grid, notes and timer live in this browser's local storage. Close the tab, come back tomorrow.

## How generation works

A complete valid grid is built by randomised backtracking, then cells are removed one at a time; a removal is kept only if a solver still finds exactly one solution. The Daily puzzle uses a seeded generator keyed to the date, so it is identical for every visitor that day.

## Design

Warm editorial newspaper: ivory paper, espresso ink, bronze/amber/terracotta, Fraunces + Inter, cinematic intro (tap to skip, quick on return), 3-step coach, AI-generated warm photography with slow Ken Burns drift, wooden number tiles, confetti on solve.

## Privacy

No backend, no signup, no tracking. Everything is stored only in your browser (`sudokukit_v1` in localStorage) and can be erased from the ledger.

## QA

`qa-test.js` — 58 headless jsdom assertions including an independent solver proving unique solutions at Easy/Medium/Expert, Daily determinism, notes, hints, undo, win/stats and keyboard play. `node --check` clean, zero uncaught JS errors.

## Files

- `index.html` — the whole app (single file, no build step)
- `sudokukit-hero.webp`, `sudokukit-flatlay.webp` — AI-generated photography
- Topic docs: TECHNIQUES, DAILY-PUZZLE, DIFFICULTY, NOTES-AND-HINTS, KEYBOARD, PRINTING, PRIVACY, STORAGE, ACCESSIBILITY, FAQ, GLOSSARY, CHANGELOG, ROADMAP
