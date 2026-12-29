# Taboo

Play Taboo for free in your browser. Give clues to help your team guess the word before the round ends. Do not use the five forbidden words.

<p align="center">
  <img src=".github/assets/gameplay.png" alt="Playing a round of Taboo" width="45%">
  &nbsp;&nbsp;
  <img src=".github/assets/instructions.png" alt="Taboo game instructions" width="45%">
</p>

## Start the game

In `.env.local`, set `GLOBAL_CONFIG` to the connection string for your Vercel Global Config store. You can also use `EDGE_CONFIG`. The store must contain a `cards` key.

```bash
vp install
vp run dev
```

## Optional analytics

Set `NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN` before building to enable PostHog and its same-origin proxy at `/apple`. The default region is US. For EU projects, set `NEXT_PUBLIC_POSTHOG_HOST=https://eu.i.posthog.com`. For self-hosted PostHog, use the upstream origin for both ingestion and assets.

## Software

- React 19
- Next.js App Router
- Tailwind CSS v4
- Zustand
- Vite+

## Update cards

Edit `cards` in Vercel Global Config. Use `[target, [trap1, trap2, trap3, trap4, trap5]]` for each card. You do not need to deploy the app again.

The browser saves the last valid deck. Players can use it while the browser checks `/cards.json` for updates. If the browser cannot load either deck, select **Try again**.
