import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogPopup,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { resetGame } from "@/game/settings";

export function ResetDialog({ onReset }: { onReset: () => void }) {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="destructive-ghost" size="sm" />}>
        Reset game
      </DialogTrigger>
      <DialogPopup>
        <DialogHeader className="shrink overflow-y-auto overscroll-contain">
          <DialogTitle>Reset game?</DialogTitle>
          <DialogDescription>
            The game replaces all teams with Team 1 and Team 2. It clears the scores and card
            history. Your settings stay the same. You cannot undo this action.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" size="sm" />}>Cancel</DialogClose>
          <DialogClose
            render={<Button variant="destructive" size="sm" />}
            onClick={() => {
              resetGame();
              onReset();
            }}
          >
            Reset game
          </DialogClose>
        </DialogFooter>
      </DialogPopup>
    </Dialog>
  );
}
