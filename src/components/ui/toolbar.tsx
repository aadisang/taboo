"use client";

import { Toolbar as BaseToolbar } from "@base-ui/react/toolbar";
import { mergeClasses } from "@/lib/classes";

export function Toolbar({ className, ...props }: BaseToolbar.Root.Props) {
  return (
    <BaseToolbar.Root
      className={mergeClasses(
        "relative flex gap-2 rounded-xl border border-border bg-card p-1 text-card-foreground",
        className,
      )}
      data-slot="toolbar"
      {...props}
    />
  );
}

export function ToolbarButton(props: BaseToolbar.Button.Props) {
  return <BaseToolbar.Button data-slot="toolbar-button" {...props} />;
}
