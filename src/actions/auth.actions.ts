"use server";

import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";
import { generateUniqueAccountNumber } from "@/lib/account-number";
import { sendVerificationEmail, sendPasswordResetEmail } from "@/lib/email";
import { redeemInvite } from "@/lib/invites";
import {
  resetPasswordSchema,
  type RegisterInput,
  type ResetPasswordInput,
} from "@/validations/auth.schema";

export async function registerUser(data: RegisterInput) {
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) {
    return { error: "An account with this email already exists." };
  }

  const hashedPassword = await bcrypt.hash(data.password, 12);
  const verificationToken = randomBytes(32).toString("hex");
  const accountNumber = await generateUniqueAccountNumber();

  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      phone: data.phone,
      password: hashedPassword,
      verificationToken,
      accountNumber,
      emailVerified: false,
      kycStatus: "not_started",
    },
  });

  await sendVerificationEmail(user.email, user.name, verificationToken);

  return { success: "Verification email sent. Please check your inbox." };
}

export async function verifyEmail(token: string) {
  if (typeof token !== "string" || !token) {
    return { error: "Invalid or expired verification link." };
  }

  const user = await prisma.user.findFirst({
    where: { verificationToken: token },
  });

  if (!user) {
    return { error: "Invalid or expired verification link." };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { emailVerified: true, verificationToken: null },
  });

  return { success: true, userId: user.id };
}

export async function forgotPassword(email: string) {
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    // Return success to prevent email enumeration
    return { success: "If that email exists, a reset link has been sent." };
  }

  const resetToken = randomBytes(32).toString("hex");
  const expiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  await prisma.user.update({
    where: { id: user.id },
    data: { resetPasswordToken: resetToken, resetPasswordExpiry: expiry },
  });

  await sendPasswordResetEmail(user.email, user.name, resetToken);

  return { success: "If that email exists, a reset link has been sent." };
}

export async function acceptInvite(token: string, data: ResetPasswordInput) {
  if (typeof token !== "string" || !token) {
    return { error: "Invalid or expired invite link." };
  }
  const parsed = resetPasswordSchema.safeParse(data);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  if (!(await redeemInvite(token, parsed.data.password))) {
    return { error: "Invalid or expired invite link. Ask the admin for a new one." };
  }
  return { success: "Password created. Please log in." };
}

export async function resetPassword(token: string, data: ResetPasswordInput) {
  // Prisma ignores undefined filters, so a missing token would match any pending reset
  if (typeof token !== "string" || !token) {
    return { error: "Invalid or expired reset link." };
  }
  const parsed = resetPasswordSchema.safeParse(data);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const user = await prisma.user.findFirst({
    where: {
      resetPasswordToken: token,
      resetPasswordExpiry: { gt: new Date() },
    },
  });

  if (!user) {
    return { error: "Invalid or expired reset link." };
  }

  const hashedPassword = await bcrypt.hash(parsed.data.password, 12);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      password: hashedPassword,
      resetPasswordToken: null,
      resetPasswordExpiry: null,
      // The link was emailed, so using it proves they own the address
      emailVerified: true,
      verificationToken: null,
      inviteTokenHash: null,
      inviteExpiry: null,
    },
  });

  return { success: "Password reset successfully. Please log in." };
}

export async function setPin(userId: string, pin: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true } });
  if (!user) return { error: "User not found." };

  const hashedPin = await bcrypt.hash(pin, 12);
  await prisma.user.update({ where: { id: userId }, data: { pin: hashedPin }, select: { id: true } });

  return { success: true };
}

export async function verifyPin(userId: string, pin: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { pin: true } });
  if (!user || !user.pin) return false;
  return bcrypt.compare(pin, user.pin);
}

export async function changePin(
  userId: string,
  currentPin: string,
  newPin: string
) {
  const isValid = await verifyPin(userId, currentPin);
  if (!isValid) return { error: "Current PIN is incorrect." };

  const hashedPin = await bcrypt.hash(newPin, 12);
  await prisma.user.update({ where: { id: userId }, data: { pin: hashedPin }, select: { id: true } });

  return { success: true };
}
