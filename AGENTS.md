# Agent instructions

## Tabu card UI
- Keep the main term visually dominant and the six forbidden terms clearly readable.
- The card geometry must not depend on the length of the displayed term.
- Preserve the dedicated tablet (800px), phone (600px), and narrow-phone (360px) responsive rules.
- Long terms and forbidden words must wrap inside their allocated areas; do not allow content to resize the card.

## Required checks
Run these commands before submitting changes:

```bash
npm test
npm run build
```

The layout contract is covered by `tests/tabu-card-layout.test.js`. Extend those tests whenever card dimensions, typography hierarchy, or responsive breakpoints change.
