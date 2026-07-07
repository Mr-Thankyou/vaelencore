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

export type EditUserInput = z.infer<typeof editUserSchema>;
export type GenerateTransactionsInput = z.infer<
  typeof generateTransactionsSchema
>;
export type AcceptableAccountInput = z.infer<typeof acceptableAccountSchema>;
export type AcceptableBankInput = z.infer<typeof acceptableBankSchema>;
export type AppSettingsInput = z.infer<typeof appSettingsSchema>;
