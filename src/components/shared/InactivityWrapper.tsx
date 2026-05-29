"use client";

import { useInactivity } from "@/hooks/useInactivity";

export function InactivityWrapper({ children }: { children: React.ReactNode }) {
  useInactivity();
  return <>{children}</>;
}
