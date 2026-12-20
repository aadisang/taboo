const help = { key: "?", label: "Help" };

export const shortcuts = {
  idle: [{ key: "Space", label: "Start round" }, help],
  playing: [
    { key: "Space", label: "Correct" },
    { key: "S", label: "Skip" },
    { key: "P", label: "Pause" },
    help,
  ],
  paused: [{ key: "P", label: "Resume" }, { key: "Backspace", label: "Previous" }, help],
} as const;
