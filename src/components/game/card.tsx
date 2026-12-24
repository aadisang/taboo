import type { Card as CardData } from "@/types/cards";

export function Card({ card: { word, traps } }: { card: CardData }) {
  return (
    <article aria-live="polite" aria-atomic="true" className="text-center">
      <h2 className="grid place-items-center text-4xl font-semibold tracking-tight text-balance wrap-anywhere md:text-5xl">
        {word}
      </h2>

      <div className="mt-4 flex items-center gap-3 sm:mt-8">
        <div className="h-px flex-1 bg-border" />
        <span className="section-label">Do not say</span>
        <div className="h-px flex-1 bg-border" />
      </div>

      <ul className="mt-3 grid gap-1 wrap-anywhere text-lg text-muted-foreground sm:mt-6 sm:gap-2 sm:text-xl">
        {traps.map((trap) => (
          <li key={trap} className="font-medium">
            {trap}
          </li>
        ))}
      </ul>
    </article>
  );
}
