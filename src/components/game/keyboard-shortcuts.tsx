import { Kbd } from "@/components/ui/kbd";
import { shortcuts } from "@/config/shortcuts";
import type { RoundStatus } from "@/types/round";

export function KeyboardShortcuts({ status }: { status: RoundStatus }) {
  return (
    <ul className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
      {shortcuts[status].map(({ key, label }) => (
        <li key={label} className="flex items-center gap-2">
          <Kbd>{key}</Kbd>
          <span>{label}</span>
        </li>
      ))}
    </ul>
  );
}
