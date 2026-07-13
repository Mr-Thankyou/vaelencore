"use client";

import { useEffect, useRef } from "react";
import { signOut } from "next-auth/react";
import { toast } from "sonner";

const INACTIVITY_TIMEOUT = 8 * 60 * 1000; // 8 minutes
const WARNING_BEFORE = 60 * 1000; // warn 1 minute before logout

export function useInactivity() {
  const timer = useRef<NodeJS.Timeout | null>(null);
  const warningTimer = useRef<NodeJS.Timeout | null>(null);
  const warnedRef = useRef(false);

  const clearTimers = () => {
    if (timer.current) clearTimeout(timer.current);
    if (warningTimer.current) clearTimeout(warningTimer.current);
  };

  const logout = () => {
    signOut({ callbackUrl: "/login?reason=inactivity" });
  };

  const resetTimer = () => {
    clearTimers();
    warnedRef.current = false;

    warningTimer.current = setTimeout(() => {
      if (!warnedRef.current) {
        warnedRef.current = true;
        toast.warning("You will be logged out in 1 minute due to inactivity.", {
          duration: 10000,
        });
      }
    }, INACTIVITY_TIMEOUT - WARNING_BEFORE);

    timer.current = setTimeout(logout, INACTIVITY_TIMEOUT);
  };

  useEffect(() => {
    const events = ["mousemove", "keydown", "click", "scroll", "touchstart"];
    events.forEach((e) =>
      window.addEventListener(e, resetTimer, { passive: true }),
    );
    resetTimer();

    return () => {
      clearTimers();
      events.forEach((e) => window.removeEventListener(e, resetTimer));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
