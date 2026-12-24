"use client";

import { Field as BaseField } from "@base-ui/react/field";
import type React from "react";
import { mergeClasses } from "@/lib/classes";

export function Field({ className, ...props }: BaseField.Root.Props): React.ReactElement {
  return (
    <BaseField.Root
      className={mergeClasses("flex flex-col gap-1.5", className)}
      data-slot="field"
      {...props}
    />
  );
}

export function FieldLabel({ className, ...props }: BaseField.Label.Props): React.ReactElement {
  return (
    <BaseField.Label
      className={mergeClasses("font-medium text-foreground text-sm", className)}
      data-slot="field-label"
      {...props}
    />
  );
}

export function FieldError({ className, ...props }: BaseField.Error.Props): React.ReactElement {
  return (
    <BaseField.Error
      className={mergeClasses("text-foreground text-sm", className)}
      data-slot="field-error"
      {...props}
    />
  );
}
