import { X } from "lucide-react";
import { clsx } from "clsx";
import { useState, type ComponentProps, type MouseEventHandler } from "react";
import { Button } from "@/components/ui/button";

export function Alert({
  className,
  children,
  onDismiss,
  dismissLabel = "Dismiss alert",
  ...props
}: ComponentProps<"div"> & {
  onDismiss?: MouseEventHandler<HTMLButtonElement>;
  dismissLabel?: string;
}) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return (
    <div
      role="alert"
      data-slot="alert"
      className={clsx(
        "relative grid w-full grid-cols-[minmax(2.75rem,1fr)_auto_minmax(2.75rem,1fr)] items-center border-border border-b bg-muted text-xs text-foreground",
        className,
      )}
      {...props}
    >
      {children}
      {onDismiss && (
        <AlertAction className="justify-self-end">
          <Button
            variant="ghost"
            size="icon-lg"
            className="rounded-none! focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-4 focus-visible:outline-foreground focus-visible:ring-0! active:bg-foreground/10"
            aria-label={dismissLabel}
            onClick={(event) => {
              setDismissed(true);
              onDismiss(event);
            }}
          >
            <X aria-hidden="true" />
          </Button>
        </AlertAction>
      )}
    </div>
  );
}

export function AlertTitle({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="alert-title" className={clsx("font-medium", className)} {...props} />;
}

function AlertAction({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-action"
      className={clsx("flex items-center gap-1", className)}
      {...props}
    />
  );
}
