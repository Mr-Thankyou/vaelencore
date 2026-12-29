"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { LivePhoto, toSmallJpeg } from "@/components/kyc/LivePhoto";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ID_TYPES,
  TAX_ID_PATTERN,
  type KycDetails,
} from "@/validations/kyc.schema";

const FIELDS = [
  { key: "name", label: "Full legal name", type: "text", maxLength: 100 },
  {
    key: "dateOfBirth",
    label: "Date of birth",
    type: "date",
    maxLength: undefined,
  },
  { key: "phone", label: "Phone", type: "tel", maxLength: 30 },
  { key: "email", label: "Email", type: "email", maxLength: 254 },
  { key: "address", label: "Home address", type: "text", maxLength: 200 },
  {
    key: "taxId",
    label: "SSN/ITIN",
    type: "text",
    maxLength: 20,
  },
  {
    key: "idExpires",
    label: "ID expiry date",
    type: "date",
    maxLength: undefined,
  },
] as const;

const EMPTY_DETAILS: KycDetails = {
  name: "",
  dateOfBirth: "",
  phone: "",
  email: "",
  address: "",
  taxId: "",
  idType: ID_TYPES[0],
  idExpires: "",
  Image: "",
  LiveImage: "",
};

async function fileToSmallJpeg(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  try {
    return toSmallJpeg(bitmap, bitmap.width, bitmap.height);
  } finally {
    bitmap.close();
  }
}

interface Props {
  status: string;
  rejectionReason?: string | null;
}

export function KycPanel({ status, rejectionReason }: Props) {
  const router = useRouter();
  const [details, setDetails] = useState(EMPTY_DETAILS);
  const [submitting, setSubmitting] = useState(false);

  const pickImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    const file = input.files?.[0];
    setDetails((prev) => ({ ...prev, Image: "" }));
    if (!file) return;
    try {
      const Image = await fileToSmallJpeg(file);
      // Ignore the result if another photo was picked in the meantime.
      if (input.files?.[0] === file) setDetails((prev) => ({ ...prev, Image }));
    } catch {
      if (input.files?.[0] !== file) return;
      input.value = "";
      toast.error("Could not use that image. Please try a JPEG or PNG photo.");
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!details.Image) {
      toast.error("Add a photo of yourself.");
      return;
    }
    if (!details.LiveImage) {
      toast.error("Take a live photo of yourself.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/kyc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ details }),
      });
      const result = await res.json();
      if (result.error) toast.error(result.error);
      else toast.success("Verification submitted.");
      router.refresh();
    } catch {
      toast.error("Could not submit. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-semibold">
          Identity Verification
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        {status === "verified" && (
          <p>
            Your identity verification is complete. You can send and receive
            money.
          </p>
        )}

        {status === "pending" && (
          <p>
            Your verification is pending review. You will receive an email
            telling you whether it was accepted or rejected, and why. Until then
            you can receive money but not send it.
          </p>
        )}

        {(status === "not_started" || status === "rejected") && (
          <>
            {status === "rejected" && (
              <p className="rounded-md border border-red-300 p-3 text-red-600">
                Your last verification was rejected
                {rejectionReason ? `: ${rejectionReason}` : "."}
              </p>
            )}
            <p className="text-gray-500">
              You can receive money but not send it until you are verified.
            </p>

            <form onSubmit={submit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {FIELDS.map(({ key, label, type, maxLength }) => (
                  <div key={key} className="space-y-2">
                    <Label htmlFor={`kyc-${key}`}>{label}</Label>
                    <Input
                      id={`kyc-${key}`}
                      type={type}
                      maxLength={maxLength}
                      required
                      {...(key === "taxId" && {
                        pattern: TAX_ID_PATTERN,
                        placeholder: "123456789",
                        title: "Enter your SSN or ITIN using numbers only",
                        autoComplete: "off",
                      })}
                      value={details[key]}
                      onChange={(e) =>
                        setDetails((prev) => ({
                          ...prev,
                          [key]: e.target.value,
                        }))
                      }
                    />
                  </div>
                ))}
                <div className="space-y-2">
                  <Label htmlFor="kyc-idType">ID type</Label>
                  <Select
                    value={details.idType}
                    onValueChange={(v) =>
                      setDetails((prev) => ({
                        ...prev,
                        idType: v as KycDetails["idType"],
                      }))
                    }
                  >
                    <SelectTrigger id="kyc-idType">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ID_TYPES.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="kyc-Image">Photo of yourself</Label>
                  <Input
                    id="kyc-Image"
                    type="file"
                    accept="image/*"
                    required
                    aria-describedby="kyc-Image-note"
                    onChange={pickImage}
                  />

                  {details.Image && (
                    <Image
                      src={details.Image}
                      alt="Preview of yourphoto"
                      width={160}
                      height={160}
                      unoptimized
                      className="h-40 w-40 rounded-md border object-cover"
                    />
                  )}
                </div>
                <LivePhoto
                  value={details.LiveImage}
                  onChange={(LiveImage) =>
                    setDetails((prev) => ({ ...prev, LiveImage }))
                  }
                />
              </div>
              <Button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#0F2D5E] hover:bg-[#0a1f42] text-white"
              >
                {submitting && (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                )}
                Submit for Review
              </Button>
            </form>
          </>
        )}
      </CardContent>
    </Card>
  );
}
