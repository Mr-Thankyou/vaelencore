"use client";

import { useEffect, useState } from "react";
import { Mail, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// Lets the dashboard finish loading first, so the opening animation runs smoothly.
const OPEN_DELAY_MS = 600;
const AUTO_CLOSE_MS = 7000;

export function InactiveAccountDialog({ mailtoHref }: { mailtoHref: string | null }) {
  const [open, setOpen] = useState(false);

  // The login page sets this marker; removing it here limits the popup to once per login.
  useEffect(() => {
    const timer = setTimeout(() => {
      if (sessionStorage.getItem("justLoggedIn")) {
        sessionStorage.removeItem("justLoggedIn");
        setOpen(true);
      }
    }, OPEN_DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!open) return;
    const timer = setTimeout(() => setOpen(false), AUTO_CLOSE_MS);
    return () => clearTimeout(timer);
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="w-[calc(100%-2rem)] rounded-lg sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-950">
            <TriangleAlert className="h-6 w-6 text-amber-600 dark:text-amber-400" />
          </div>
          <DialogTitle className="pt-2 text-center text-lg text-[#0F2D5E] dark:text-white">
            Account Inactive
          </DialogTitle>
          <DialogDescription asChild>
            <div className="space-y-3 text-center">
              <p>
                Your account is currently inactive. You can still view your account, but you
                can&apos;t send or receive money while it is inactive.
              </p>
              <p>Please message customer care to have it reactivated.</p>
            </div>
          </DialogDescription>
        </DialogHeader>
        {mailtoHref && (
          <Button asChild className="mt-2 w-full bg-[#0F2D5E] hover:bg-[#0a1f42] text-white">
            <a href={mailtoHref}>
              <Mail className="h-4 w-4" />
              Email Customer Care
            </a>
          </Button>
        )}
      </DialogContent>
    </Dialog>
  );
}
