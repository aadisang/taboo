import type { ComponentProps } from "react";
import { mergeClasses } from "@/lib/classes";

export function Key({ className, ...props }: ComponentProps<"kbd">) {
  return (
    <kbd
      className={mergeClasses(
        "pointer-events-none inline-flex h-5 min-w-5 select-none items-center justify-center rounded-sm border border-border bg-muted px-1.5 font-sans text-xs font-medium text-foreground",
        className,
      )}
      data-slot="kbd"
      {...props}
    />
  );
}
