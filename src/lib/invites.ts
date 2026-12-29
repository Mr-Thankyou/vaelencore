import { createHash, randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { generateUniqueAccountNumber } from "@/lib/account-number";
import { sendInviteEmail } from "@/lib/email";
import { buildOpeningTransactions } from "@/lib/generate-transactions";
import { getAppSettings } from "@/actions/admin.actions";
import type { CreateUserInput } from "@/validations/admin.schema";

const INVITE_LIFETIME_MS = 48 * 60 * 60 * 1000;

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function newInvite() {
  const token = randomBytes(32).toString("hex");
  return {
    token,
    fields: {
      inviteTokenHash: hashToken(token),
      inviteExpiry: new Date(Date.now() + INVITE_LIFETIME_MS),
    },
  };
}

/** Callers must check that the request comes from an admin. */
export async function createInvitedUser(data: CreateUserInput) {
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) return { error: "An account with this email already exists." };

  const { openingTransactions, ...account } = data;
  const { token, fields } = newInvite();
  const { transactions, balance } = buildOpeningTransactions(openingTransactions, data.name);
  const transactionLimit =
    data.transactionLimit ?? (await getAppSettings()).defaultTransactionLimit;

  try {
    const user = await prisma.user.create({
      data: {
        ...account,
        ...fields,
        transactionLimit,
        balance,
        // Nested, so the balance and its history are saved together or not at all
        transactions: { create: transactions },
        // Nobody knows this value, so login is impossible until the invite is used
        password: await bcrypt.hash(randomBytes(32).toString("hex"), 12),
        accountNumber: await generateUniqueAccountNumber(),
        role: "user",
        emailVerified: false,
        kycStatus: "not_started",
      },
    });
    const emailSent = await sendInviteEmail(
      user.email,
      user.name,
      user.accountNumber,
      token,
    );
    return { success: true, emailSent };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return { error: "That email, or a generated number, is already in use. Try again." };
    }
    throw error;
  }
}

/** Replaces the old link. Callers must check that the request comes from an admin. */
export async function resendInvite(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return { error: "User not found." };
  if (!user.inviteTokenHash) {
    return { error: "This user has already set up their account." };
  }

  const { token, fields } = newInvite();
  // Matching the old hash stops this from reopening an invite that was just used
  const { count } = await prisma.user.updateMany({
    where: { id: userId, inviteTokenHash: user.inviteTokenHash },
    data: fields,
  });
  if (count === 0) return { error: "This invite just changed. Refresh and try again." };

  const emailSent = await sendInviteEmail(
    user.email,
    user.name,
    user.accountNumber,
    token,
  );
  return { success: true, emailSent };
}

/** Returns false when the link is wrong, expired or already used. */
export async function redeemInvite(token: string, password: string) {
  const { count } = await prisma.user.updateMany({
    where: { inviteTokenHash: hashToken(token), inviteExpiry: { gt: new Date() } },
    data: {
      password: await bcrypt.hash(password, 12),
      emailVerified: true,
      inviteTokenHash: null,
      inviteExpiry: null,
      resetPasswordToken: null,
      resetPasswordExpiry: null,
    },
  });
  return count === 1;
}
