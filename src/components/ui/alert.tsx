import { X } from "@phosphor-icons/react";
import { cva, type VariantProps } from "class-variance-authority";
import { useState, type ComponentProps, type MouseEventHandler } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/utils/cn";

// Coss Alert composition, with a compact page-wide announcement variant.
const alertVariants = cva("relative grid w-full text-foreground", {
  variants: {
    variant: {
      default:
        "grid-cols-[1fr_auto] gap-x-2 gap-y-0.5 rounded-xl border border-border px-3.5 py-3 text-sm",
      banner:
        "grid-cols-[minmax(2.75rem,1fr)_auto_minmax(2.75rem,1fr)] items-center border-border border-b bg-muted text-xs",
    },
  },
  defaultVariants: { variant: "default" },
});

export function Alert({
  className,
  variant,
  children,
  onDismiss,
  dismissLabel = "Dismiss alert",
  ...props
}: ComponentProps<"div"> &
  VariantProps<typeof alertVariants> & {
    onDismiss?: MouseEventHandler<HTMLButtonElement>;
    dismissLabel?: string;
  }) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return (
    <div
      role="alert"
      data-slot="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    >
      {children}
      {onDismiss && (
        <AlertAction className="justify-self-end">
          <Button
            variant="ghost"
            size="icon"
            className="size-11 rounded-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-4 focus-visible:outline-foreground focus-visible:ring-0 active:bg-foreground/10 sm:size-11"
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
  return <div data-slot="alert-title" className={cn("font-medium", className)} {...props} />;
}

export function AlertAction({ className, ...props }: ComponentProps<"div">) {
  return (
    <div data-slot="alert-action" className={cn("flex items-center gap-1", className)} {...props} />
  );
}
