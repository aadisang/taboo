import { SpinnerGapIcon } from "@phosphor-icons/react";
import type React from "react";
import { cn } from "@/utils/cn";

export function Spinner({
  className,
  ...props
}: React.ComponentProps<typeof SpinnerGapIcon>): React.ReactElement {
  return (
    <SpinnerGapIcon
      aria-label="Loading"
      className={cn("motion-safe:animate-spin", className)}
      role="status"
      {...props}
    />
  );
}
