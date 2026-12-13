# Agent instructions

## Tabu card UI
- Keep the main term visually dominant and the six forbidden terms clearly readable.
- The card geometry must not depend on the length of the displayed term.
- Preserve the dedicated tablet (800px), phone (600px), and narrow-phone (360px) responsive rules.
- Long terms and forbidden words must wrap inside their allocated areas; do not allow content to resize the card.\n- Show the six forbidden terms in a balanced, borderless 3x2 grid on wider screens and 2x3 grid on phones. Keep the main term and forbidden terms larger while preserving their visual hierarchy.

## Required checks
Run these commands before submitting changes:

```bash
npm test
npm run build
```

The layout contract is covered by `tests/tabu-card-layout.test.js`. Extend those tests whenever card dimensions, typography hierarchy, or responsive breakpoints change.

## Git workflow (always applies in this repo)
- Small, contained changes (bugfixes, refactors, documentation): commit directly on `main` and push.
- Deep-reaching changes or extensive extensions (new games, architectural changes, broad refactors): create a feature branch and open a pull request against `main` instead of pushing directly.
