import { z } from "zod";

export const transferSchema = z.object({
  accountNumber: z
    .string()
    .min(8, "Account number must be at least 8 digits")
    .regex(/^\d+$/, "Account number must contain only numbers"),
  bankName: z.string().min(1, "Bank name is required"),
  receiverName: z.string().min(2, "Receiver name is required"),
  amount: z
    .number()
    .positive("Amount must be positive")
    .min(1, "Minimum transfer amount is $1"),
  narration: z.string().optional(),
});

export type TransferInput = z.infer<typeof transferSchema>;
