export const gameRules = [
  {
    title: "Describe the word",
    body: "One player is the clue-giver. They see the card and help their team guess the big word on top.",
  },
  {
    title: "Avoid the taboo words",
    body: "Five forbidden words sit under each card. Sound-alikes, rhymes, charades, abbreviations, and spelling all count as a slip.",
  },
  {
    title: "Score and skip",
    body: "Choose Correct when your team guesses the word. After your free skips, each skip costs the penalty set in Settings.",
  },
  {
    title: "Beat the clock",
    body: "When the timer hits zero the round ends mid-card. The current card doesn't count and the device passes to the next team.",
  },
  {
    title: "Honor system",
    body: "If the other team hears a forbidden word, call it out and choose Skip. Pause the round to settle disputes.",
  },
] as const;
