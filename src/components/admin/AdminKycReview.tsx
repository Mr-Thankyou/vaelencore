"use client";

import { useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatDate } from "@/lib/utils";
import type { StoredKycDetails } from "@/validations/kyc.schema";

const CHECKS = [
  "Full legal name is complete and consistent",
  "ID has not expired",
];

const LIVE_PHOTO_CHECKS = [
  "Live photo matches the uploaded photo",
  "Live photo shows the user holding their ID",
];

export interface KycEventData {
  id: string;
  action: string;
  reason?: string | null;
  reviewer?: string | null;
  createdAt: Date | string;
}

interface Props {
  userId: string;
  status: string;
  details?: StoredKycDetails | null;
  events: KycEventData[];
  onReviewed: (verified: boolean) => void;
}

export function AdminKycReview({
  userId,
  status,
  details,
  events,
  onReviewed,
}: Props) {
  const [checked, setChecked] = useState<string[]>([]);
  const [reason, setReason] = useState("");
  const [saving, setSaving] = useState(false);

  const fields: [string, string | null | undefined][] = details
    ? [
        ["Full legal name", details.name],
        ["Date of birth", details.dateOfBirth],
        ["Phone", details.phone],
        ["Email", details.email],
        ["Home address", details.address],
        ["SSN/ITIN", details.taxId],
        ["ID type", details.idType],
        ["ID expiry date", details.idExpires],
      ]
    : [];

  const photos = [
    { label: "Uploaded photo", src: details?.Image },
    { label: "Live photo", src: details?.LiveImage },
  ].filter((p): p is { label: string; src: string } => !!p.src);

  // Submissions made before live photos existed have nothing to compare.
  const checks =
    photos.length === 2 ? [...CHECKS, ...LIVE_PHOTO_CHECKS] : CHECKS;

  const review = async (decision: "approve" | "reject") => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/kyc/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision, reason: reason || undefined }),
      });
      const result = await res.json();
      if (result.error) {
        toast.error(result.error);
        return;
      }
      if (result.emailSent) toast.success("Decision saved and email sent.");
      else toast.warning("Decision saved, but the email could not be sent.");
      setChecked([]);
      setReason("");
      onReviewed(decision === "approve");
    } catch {
      toast.error("Could not save the decision. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">
          KYC status: {status.replace("_", " ")}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {details ? (
          <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
            {fields.map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs text-gray-500">{label}</dt>
                <dd className="font-medium break-words">{value || "—"}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="text-sm text-gray-500">
            No verification has been submitted.
          </p>
        )}

        {photos.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {photos.map(({ label, src }) => (
              <div key={label} className="space-y-2">
                <p className="text-xs text-gray-500">{label}</p>
                <Image
                  src={src}
                  alt={`${label} of the user's face`}
                  width={320}
                  height={320}
                  unoptimized
                  className="h-auto max-h-80 w-auto max-w-full rounded-md border"
                />
              </div>
            ))}
          </div>
        )}

        {status === "pending" && (
          <div className="space-y-4">
            {checks.map((check) => (
              <div key={check} className="flex items-center gap-2">
                <Checkbox
                  id={check}
                  checked={checked.includes(check)}
                  onCheckedChange={(v) =>
                    setChecked((prev) =>
                      v ? [...prev, check] : prev.filter((c) => c !== check),
                    )
                  }
                />
                <Label htmlFor={check}>{check}</Label>
              </div>
            ))}
            <div className="space-y-2">
              <Label htmlFor="kyc-reason">
                Reason (required to reject, emailed to the user)
              </Label>
              <Textarea
                id="kyc-reason"
                maxLength={500}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>
            <div className="flex gap-3">
              <Button
                onClick={() => review("approve")}
                disabled={saving || checked.length < checks.length}
                className="bg-[#1D9E75] hover:bg-[#178a63] text-white"
              >
                Approve
              </Button>
              <Button
                variant="destructive"
                onClick={() => review("reject")}
                disabled={saving || !reason.trim()}
              >
                Reject
              </Button>
            </div>
          </div>
        )}

        {events.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-sm font-semibold">Audit log</h3>
            <ul className="space-y-2 text-sm">
              {events.map((e) => (
                <li
                  key={e.id}
                  className="border-b last:border-0 dark:border-gray-800 pb-2"
                >
                  <span className="font-medium capitalize">{e.action}</span>
                  {e.reviewer && ` by ${e.reviewer}`}
                  <span className="text-gray-500">
                    {" "}
                    · {formatDate(e.createdAt)}
                  </span>
                  {e.reason && <p className="text-gray-500">{e.reason}</p>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
