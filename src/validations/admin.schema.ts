import { z } from "zod";

export const editUserSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  address: z.string().optional(),
  balance: z.number().min(0),
  role: z.enum(["user", "admin"]),
  password: z.string().optional(),
  pin: z.string().length(4).regex(/^\d+$/).optional().or(z.literal("")),
  transactionLimit: z.number().positive(),
  isActive: z.boolean(),
  // Sent only when the admin changed the checkbox
  kycVerified: z.boolean().optional(),
  isRestricted: z.boolean(),
  isSuspended: z.boolean(),
  isLoginRestricted: z.boolean(),
});

export const OPENING_TRANSACTION_TYPES = [
  "Mobile Transfer",
  "Bank Deposit",
  "Wire Transfer",
] as const;

const openingTransactionSchema = z.object({
  sender: z.string().trim().min(2, "Enter who each payment came from"),
  amount: z
    .number("Enter a valid amount")
    .min(0.01, "Each amount must be at least $0.01")
    .transform((amount) => Math.round(amount * 100) / 100),
  transactionType: z.enum(OPENING_TRANSACTION_TYPES),
  // Five minutes of slack for a browser clock that runs fast
  date: z.coerce
    .date("Enter a valid date")
    .refine((date) => date.getTime() <= Date.now() + 5 * 60 * 1000, "Dates can't be in the future"),
});

export const createUserSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().toLowerCase().email("Invalid email address"),
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9\s\-()]{10,15}$/, "Enter a valid phone number"),
  // The starting balance is the total of these
  openingTransactions: z.array(openingTransactionSchema).max(50, "Add at most 50 payments"),
  // Omitted means the default limit from the admin settings
  transactionLimit: z
    .number("Enter a valid transaction limit")
    .positive("Transaction limit must be above 0")
    .optional(),
  isActive: z.boolean(),
  isRestricted: z.boolean(),
  isSuspended: z.boolean(),
  isLoginRestricted: z.boolean(),
});

export const generateTransactionsSchema = z.object({
  userId: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  count: z.number().min(1).max(500),
  minAmount: z.number().positive(),
  maxAmount: z.number().positive(),
  types: z.array(z.string()).min(1),
});

export const acceptableAccountSchema = z.object({
  accountNumber: z.string().min(8).regex(/^\d+$/),
  ownerName: z.string().min(2),
  bankName: z.string().min(2),
});

export const acceptableBankSchema = z.object({
  name: z.string().min(2),
});

export const appSettingsSchema = z.object({
  defaultTransactionLimit: z.number().positive(),
});

export type CreateUserInput = z.infer<typeof createUserSchema>;
export type EditUserInput =z.infer<typeof editUserSchema>;
export type GenerateTransactionsInput = z.infer<
  typeof generateTransactionsSchema
>;
export type AcceptableAccountInput = z.infer<typeof acceptableAccountSchema>;
export type AcceptableBankInput = z.infer<typeof acceptableBankSchema>;
export type AppSettingsInput = z.infer<typeof appSettingsSchema>;
