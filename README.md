# Taboo

Play Taboo online for free in your browser. Split into teams, describe the card, avoid the five forbidden words, and race the timer.

<p align="center">
  <img src=".github/assets/gameplay.png" alt="Playing a round of Taboo" width="45%">
  &nbsp;&nbsp;
  <img src=".github/assets/instructions.png" alt="Taboo game instructions" width="45%">
</p>

## Getting Started

```bash
vp install
vp dev
```

## Update banner

In [Vercel Storage](https://vercel.com/spare-studio/~/stores), open **taboo-content**, edit `banner`, then save. Use a new `id` for each announcement. Keep the same `id` for corrections so people who dismissed it won't see it again. Set `banner` to `null` to hide it.

```json
{ "id": "keyboard-tips", "message": "Press ? to see how to play." }
```

Or, with the Vercel CLI signed in to the linked project:

```sh
vp run banner "Press ? to see how to play."
vp run banner off
```

The command generates a new ID for each post. Changes apply on page load without a deploy. Preview and production share the store. Without `GLOBAL_CONFIG`, the game loads without a banner.

## Tech Stack

- React 19
- TanStack Router
- Tailwind CSS v4
- Zustand
- Vite+

## Card corpus

The deck contains 1,480 cards. See [the corpus methodology and source review](corpus/README.md) for editorial standards, research, real-word candidate lists, and validation commands.
