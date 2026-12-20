import { LoaderCircle } from "lucide-react";
import { clsx } from "clsx";
import type React from "react";

export function Spinner({
  className,
  ...props
}: React.ComponentProps<typeof LoaderCircle>): React.ReactElement {
  return (
    <LoaderCircle
      aria-label="Loading"
      className={clsx("motion-safe:animate-spin", className)}
      role="status"
      {...props}
    />
  );
}
