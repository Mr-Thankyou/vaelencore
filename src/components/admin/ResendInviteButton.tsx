"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ResendInviteButton({ userId }: { userId: string }) {
  const [sending, setSending] = useState(false);

  const resend = async () => {
    setSending(true);
    try {
      const res = await fetch(`/api/admin/users/${userId}/invite`, { method: "POST" });
      const result = await res.json();
      if (result.error) toast.error(result.error);
      else if (!result.emailSent) toast.error("The invite email could not be sent.");
      else toast.success("New invite sent. The old link no longer works.");
    } catch {
      toast.error("Could not resend the invite.");
    } finally {
      setSending(false);
    }
  };

  return (
    <Button variant="outline" size="sm" onClick={resend} disabled={sending}>
      <Mail className="h-4 w-4 mr-2" />
      {sending ? "Sending..." : "Resend invite"}
    </Button>
  );
}
