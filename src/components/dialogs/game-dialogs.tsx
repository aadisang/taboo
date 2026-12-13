import { HelpDialog } from "./help-dialog";
import { ResetConfirmDialog } from "./reset-confirm-dialog";
import { SettingsDialog } from "./settings-dialog";

export type GameDialog = "settings" | "help" | "reset";

type GameDialogsProps = {
  dialog: GameDialog | null;
  setDialog: (dialog: GameDialog | null) => void;
};

export default function GameDialogs({ dialog, setDialog }: GameDialogsProps) {
  return (
    <>
      <SettingsDialog
        open={dialog === "settings"}
        onOpenChange={(open) => setDialog(open ? "settings" : null)}
        onResetRequest={() => setDialog("reset")}
      />
      <HelpDialog
        open={dialog === "help"}
        onOpenChange={(open) => setDialog(open ? "help" : null)}
      />
      <ResetConfirmDialog
        open={dialog === "reset"}
        onOpenChange={(open) => setDialog(open ? "reset" : null)}
      />
    </>
  );
}
