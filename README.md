# Taboo

Play Taboo online for free in your browser. Split into teams, describe the card, avoid the five forbidden words, and race the timer.

<p align="center">
  <img src=".github/assets/gameplay.png" alt="Playing a round of Taboo" width="45%">
  &nbsp;&nbsp;
  <img src=".github/assets/instructions.png" alt="Taboo game instructions" width="45%">
</p>

## Getting Started

Set `GLOBAL_CONFIG` in `.env.local` to the Vercel Global Config connection string for a store with a `cards` key. `EDGE_CONFIG` is also supported.

```bash
vp install
vp run dev
```

## Tech Stack

- React 19
- Next.js App Router
- Tailwind CSS v4
- Zustand
- Vite+

## Updating cards

Publish card changes directly to `cards` in Vercel Global Config. Each entry is `[target, [trap1, trap2, trap3, trap4, trap5]]`. No deployment is needed.

The browser keeps the last validated deck so players can start while `/cards.json` refreshes. If the refresh fails and no saved deck is available, players can retry.
