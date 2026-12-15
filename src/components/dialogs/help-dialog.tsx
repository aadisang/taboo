import { XIcon } from "@phosphor-icons/react";
import { GameRules } from "@/components/game/game-rules";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogPanel, DialogPopup, DialogTitle } from "@/components/ui/dialog";

export default function HelpDialog({ onClose }: { onClose: () => void }) {
  return (
    <Dialog defaultOpen onClose={onClose}>
      <DialogPopup className="p-0">
        <header className="flex shrink-0 items-center justify-between px-6 py-4">
          <DialogTitle>How to play</DialogTitle>
          <DialogClose render={<Button variant="ghost" size="icon" aria-label="Close help" />}>
            <XIcon className="size-4" weight="regular" />
          </DialogClose>
        </header>
        <DialogPanel className="px-6 pt-0 pb-6">
          <GameRules />
        </DialogPanel>
      </DialogPopup>
    </Dialog>
  );
}
