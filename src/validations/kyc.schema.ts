import { z } from "zod";

// A string, not a RegExp, so the form's HTML pattern attribute can use it too.
// Accepts any number, with optional dashes or spaces as separators.
export const TAX_ID_PATTERN = "[0-9][0-9 -]*";

export const ID_TYPES = [
  "Passport",
  "Driver's license",
  "National ID card",
] as const;

// About 500 KB of image once base64-encoded.
export const MAX_IMAGE_LENGTH = 700_000;

const Photo = (missingMessage: string) =>
  z
    .string()
    .min(1, missingMessage)
    .max(MAX_IMAGE_LENGTH, "The photo is too large.")
    .regex(
      /^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/,
      "The photo must be a JPEG image.",
    );

export const kycDetailsSchema = z.object({
  name: z.string().trim().min(1, "Enter your full legal name.").max(100),
  dateOfBirth: z.iso
    .date("Enter a valid date of birth.")
    .refine(
      (d) => new Date(d) < new Date(),
      "Date of birth must be in the past.",
    ),
  phone: z.string().trim().min(1, "Enter a phone number.").max(30),
  email: z.email("Enter a valid email address.").max(254),
  address: z.string().trim().min(1, "Enter a home address.").max(200),
  taxId: z
    .string()
    .trim()
    .regex(
      new RegExp(`^${TAX_ID_PATTERN}$`),
      "Enter your SSN/ITIN using numbers only.",
    ),
  idType: z.enum(ID_TYPES, "Choose an ID type."),
  idExpires: z.iso.date("Enter a valid ID expiry date."),
  Image: Photo("Add a photo of yourself."),
  LiveImage: Photo("Take a live photo of yourself."),
});

export type KycDetails = z.infer<typeof kycDetailsSchema>;

/** Submissions made before the SSN/ITIN, ID and user photo fields existed lack them. */
export type StoredKycDetails = Omit<
  KycDetails,
  "taxId" | "idType" | "idExpires" | "Image" | "LiveImage"
> & {
  taxId?: string | null;
  idType?: string | null;
  idExpires?: string | null;
  Image?: string | null;
  LiveImage?: string | null;
};

export const submitKycSchema = z.object({
  details: kycDetailsSchema,
});

export const reviewKycSchema = z
  .object({
    decision: z.enum(["approve", "reject"]),
    reason: z.string().trim().max(500).optional(),
  })
  .refine((d) => d.decision === "approve" || !!d.reason, {
    message: "Give a reason for the rejection.",
  });
