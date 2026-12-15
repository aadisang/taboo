import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vite-plus/test";
import { cards } from "@/data/cards";
import { useRound } from "@/hooks/use-round";
import { deckQuery } from "@/lib/queries/deck";
import { useGameStore } from "@/stores/game";

it("preserves fractional seconds through a pause and passes the turn at the deadline", async () => {
  vi.useFakeTimers();
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const container = document.createElement("div");
  const root = createRoot(container);
  const client = new QueryClient();
  client.setQueryData(deckQuery.queryKey, {
    version: "test",
    cards: cards.slice(0, 2).map(([word, traps]) => ({ word, traps })),
  });

  function Timer() {
    const round = useRound();
    const action = round.active ? round.togglePause : round.start;
    return <button onClick={() => action("button")}>{round.timeRemaining}</button>;
  }

  try {
    await act(async () =>
      root.render(
        <QueryClientProvider client={client}>
          <Timer />
        </QueryClientProvider>,
      ),
    );
    const button = container.querySelector("button");
    if (!button) throw new Error("Timer did not mount");
    const click = () => act(async () => button.click());
    const advance = (ms: number) => act(async () => vi.advanceTimersByTimeAsync(ms));
    await click();
    // Simulate a background tab that only gets its first tick near expiry.
    vi.setSystemTime(Date.now() + 58_750);
    await advance(1000);
    expect(button.textContent).toBe("1");
    await click();
    await advance(30_000);
    expect(button.textContent).toBe("1");
    await click();
    await advance(249);
    expect(useGameStore.getState().currentTeamIndex).toBe(0);
    await advance(1);
    expect(useGameStore.getState().currentTeamIndex).toBe(1);
    expect(useGameStore.getState().round).toBeNull();
  } finally {
    await act(async () => root.unmount());
    client.clear();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  }
});
