import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, X } from "lucide-react";
import { useRef, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { ResetConfirmDialog } from "@/components/dialogs/reset-confirm-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogFooter,
  DialogPanel,
  DialogPopup,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { MAX_TEAMS, MIN_TEAMS, SETTINGS_FIELDS } from "@/config/game";
import { applySettings } from "@/lib/game/game-actions";
import { gameSettingsSchema, settingsFormSchema } from "@/lib/schemas/game";
import { useGameStore } from "@/stores/game-store";
import type { SettingsFormOutput, SettingsFormValues, Team } from "@/types/game";

function createTeam(name: string): Team {
  return { id: crypto.randomUUID(), name, score: 0 };
}

export default function SettingsDialog({ onClose }: { onClose: () => void }) {
  const [open, setOpen] = useState(true);
  const popup = useRef<HTMLDivElement>(null);
  const { settings, teams } = useGameStore.getState();

  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    control,
  } = useForm<SettingsFormValues, unknown, SettingsFormOutput>({
    resolver: zodResolver(settingsFormSchema),
    defaultValues: { ...settings, teams },
  });

  const { append, fields, remove } = useFieldArray({ control, name: "teams" });

  const onSubmit = handleSubmit(({ teams, ...settings }) => {
    applySettings({ settings, teams });
    setOpen(false);
  });

  return (
    <Dialog open={open} onOpenChange={setOpen} onClose={onClose}>
      <DialogPopup ref={popup} initialFocus={popup}>
        <DialogTitle className="sr-only">Settings</DialogTitle>

        <form onSubmit={onSubmit} className="contents">
          <DialogPanel className="space-y-6">
            <fieldset className="space-y-3">
              <legend className="font-medium text-foreground text-sm">Teams</legend>
              <ul className="space-y-2">
                {fields.map((field, index) => (
                  <li key={field.id} className="flex items-center gap-2">
                    <div className="ph-no-capture min-w-0 flex-1">
                      <Input
                        type="text"
                        placeholder={`Team ${index + 1}`}
                        aria-invalid={Boolean(errors.teams?.[index]?.name)}
                        aria-label={`Team ${index + 1} name`}
                        aria-describedby={
                          errors.teams?.[index]?.name ? `team-error-${field.id}` : undefined
                        }
                        {...register(`teams.${index}.name`)}
                      />
                      {errors.teams?.[index]?.name ? (
                        <p id={`team-error-${field.id}`} className="mt-1 text-sm text-foreground">
                          Enter a team name between 1 and 24 characters.
                        </p>
                      ) : null}
                    </div>
                    {fields.length > MIN_TEAMS ? (
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => remove(index)}
                        aria-label={`Remove team ${index + 1}`}
                      >
                        <X />
                      </Button>
                    ) : null}
                  </li>
                ))}
              </ul>
              {fields.length < MAX_TEAMS ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => append(createTeam(`Team ${fields.length + 1}`))}
                  className="-ml-2"
                >
                  <Plus />
                  Add team
                </Button>
              ) : null}
            </fieldset>

            <div className="grid grid-cols-2 gap-3">
              {SETTINGS_FIELDS.map(({ name, label }) => {
                const { minValue, maxValue } = gameSettingsSchema.shape[name];
                const error = errors[name];
                return (
                  <Field key={name}>
                    <FieldLabel className="self-start">{label}</FieldLabel>
                    <Input
                      type="number"
                      inputMode="numeric"
                      min={minValue ?? undefined}
                      max={maxValue ?? undefined}
                      aria-invalid={Boolean(error)}
                      {...register(name)}
                    />
                    {error?.message && <FieldError>{error.message}</FieldError>}
                  </Field>
                );
              })}
            </div>
          </DialogPanel>

          <DialogFooter className="justify-between">
            <ResetConfirmDialog onReset={() => setOpen(false)} />
            <div className="flex flex-wrap items-center gap-2">
              <DialogClose render={<Button variant="outline" size="sm" />}>Cancel</DialogClose>
              <Button type="submit" size="sm" disabled={isSubmitting}>
                Save
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogPopup>
    </Dialog>
  );
}
