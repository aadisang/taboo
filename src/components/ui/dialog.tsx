"use client";

import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import type React from "react";
import { mergeClasses } from "@/lib/classes";

export function Dialog({
  onClose,
  onOpenChangeComplete,
  ...props
}: BaseDialog.Root.Props & { onClose?: () => void }) {
  return (
    <BaseDialog.Root
      onOpenChangeComplete={(open) => {
        onOpenChangeComplete?.(open);
        if (!open) onClose?.();
      }}
      {...props}
    />
  );
}

export function DialogTrigger(props: BaseDialog.Trigger.Props): React.ReactElement {
  return <BaseDialog.Trigger data-slot="dialog-trigger" {...props} />;
}

export function DialogClose(props: BaseDialog.Close.Props): React.ReactElement {
  return <BaseDialog.Close data-slot="dialog-close" {...props} />;
}

function DialogBackdrop({ className, ...props }: BaseDialog.Backdrop.Props): React.ReactElement {
  return (
    <BaseDialog.Backdrop
      forceRender
      className={mergeClasses(
        "fixed inset-0 z-50 bg-black/45 backdrop-blur-xs transition-opacity duration-150 ease-out data-ending-style:duration-125 data-ending-style:opacity-0 data-starting-style:opacity-0",
        className,
      )}
      data-slot="dialog-backdrop"
      {...props}
    />
  );
}

export function DialogPopup({ className, ...props }: BaseDialog.Popup.Props): React.ReactElement {
  return (
    <BaseDialog.Portal>
      <DialogBackdrop />
      <BaseDialog.Popup
        className={mergeClasses(
          "fixed left-1/2 top-1/2 z-50 flex max-h-[min(640px,calc(100dvh-2rem))] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-xl border border-border bg-popover text-foreground shadow-xl transition-[opacity,scale] duration-150 ease-out data-ending-style:duration-125 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-safe:data-starting-style:scale-97 motion-safe:data-ending-style:scale-97 motion-safe:data-nested-dialog-open:scale-96",
          className,
        )}
        data-slot="dialog-popup"
        {...props}
      />
    </BaseDialog.Portal>
  );
}

export function DialogHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>): React.ReactElement {
  return (
    <div
      className={mergeClasses(
        "flex shrink-0 flex-col gap-1 border-border border-b px-5 py-4",
        className,
      )}
      data-slot="dialog-header"
      {...props}
    />
  );
}

export function DialogPanel({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>): React.ReactElement {
  return (
    <div
      className={mergeClasses(
        "min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 [scrollbar-gutter:stable]",
        className,
      )}
      data-slot="dialog-panel"
      {...props}
    />
  );
}

export function DialogFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>): React.ReactElement {
  return (
    <div
      className={mergeClasses(
        "flex shrink-0 flex-row flex-wrap items-center justify-end gap-2 border-border border-t bg-muted/30 px-5 py-3",
        className,
      )}
      data-slot="dialog-footer"
      {...props}
    />
  );
}

export function DialogTitle({ className, ...props }: BaseDialog.Title.Props): React.ReactElement {
  return (
    <BaseDialog.Title
      className={mergeClasses("font-semibold text-base tracking-tight", className)}
      data-slot="dialog-title"
      {...props}
    />
  );
}

export function DialogDescription({
  className,
  ...props
}: BaseDialog.Description.Props): React.ReactElement {
  return (
    <BaseDialog.Description
      className={mergeClasses("text-muted-foreground text-sm", className)}
      data-slot="dialog-description"
      {...props}
    />
  );
}
