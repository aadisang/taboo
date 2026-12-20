import { SpinnerGapIcon } from "@phosphor-icons/react";
import { clsx } from "clsx";
import type React from "react";

export function Spinner({
  className,
  ...props
}: React.ComponentProps<typeof SpinnerGapIcon>): React.ReactElement {
  return (
    <SpinnerGapIcon
      aria-label="Loading"
      className={clsx("motion-safe:animate-spin", className)}
      role="status"
      {...props}
    />
  );
}
