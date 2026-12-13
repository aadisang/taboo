import { createRouter } from "@tanstack/react-router";
import { useGameStore } from "@/stores/game";
import { routeTree } from "./routeTree.gen";

export function getRouter() {
  return createRouter({
    routeTree,
    hydrate: () => {
      void useGameStore.getState().loadDeck();
    },
    scrollRestoration: true,
  });
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
