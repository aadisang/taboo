"use client";

import { Button } from "@/components/ui/button";
import { resetGame } from "@/stores/game";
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

export function ResetConfirmDialog({ onReset }: { onReset: () => void }) {
  return (
    <Dialog>
      <DialogTrigger
        render={<Button variant="ghost" size="sm" className="text-destructive-foreground" />}
      >
        Reset game
      </DialogTrigger>
      <DialogPopup>
        <DialogHeader>
          <DialogTitle>Reset game?</DialogTitle>
          <DialogDescription>
            This resets teams to Team 1 and Team 2 and clears all scores and used cards. Your
            settings stay the same. This cannot be undone.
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
