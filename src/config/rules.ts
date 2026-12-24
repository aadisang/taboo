export const rules = [
  {
    title: "Describe the word",
    body: "Choose one player to give clues. The other players on the team must guess the word at the top of the card.",
  },
  {
    title: "Avoid forbidden words",
    body: "Do not say the answer or the five words below the line. Do not use spelling, rhymes, similar sounds, gestures, or abbreviations.",
  },
  {
    title: "Score and skip",
    body: "Select Correct if your team guesses the word. Select Skip to pass. Check Settings for the number of free skips and the penalty.",
  },
  {
    title: "End the round",
    body: "The round ends when the timer reaches zero. The current card does not count. Give the device to the next team.",
  },
  {
    title: "Check the clues",
    body: "If the other team hears a forbidden word, select Skip. If the teams disagree, pause the round.",
  },
] as const;
