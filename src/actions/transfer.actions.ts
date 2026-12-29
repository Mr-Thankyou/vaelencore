"use server";

import { prisma } from "@/lib/db";
import { generateReferenceCode, generateTransactionId } from "@/lib/utils";
import { sendTransactionOTP } from "@/lib/email";
import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";

// OTP storage (in production use Redis or similar)
const otpStore = new Map<string, { otp: string; expiry: Date }>();

const INACTIVE_ERROR = "Your account is inactive. You can't send or receive money.";
const KYC_ERROR = "Complete identity verification in your profile before sending money.";

export async function lookupAccount(accountNumber: string) {
  // Check internal users
  const user = await prisma.user.findUnique({
    where: { accountNumber },
    select: { name: true, accountNumber: true },
  });
  if (user) return { name: user.name, found: true, type: "internal" };

  // Check acceptable accounts
  const acceptable = await prisma.acceptableAccount.findUnique({
    where: { accountNumber },
    select: { ownerName: true, bankName: true },
  });
  if (acceptable)
    return { name: acceptable.ownerName, found: true, type: "acceptable", bankName: acceptable.bankName };

  return { name: null, found: false, type: null };
}

export async function getAcceptableBanks() {
  return prisma.acceptableBank.findMany({ orderBy: { name: "asc" } });
}

export async function sendTransferOTP(
  userId: string,
  transfer?: { bankName: string; accountNumber: string; receiverName: string; amount: string }
) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { name: true, email: true, isActive: true, kycStatus: true },
  });
  if (!user) return { error: "User not found." };
  if (!user.isActive) return { error: INACTIVE_ERROR };
  if (user.kycStatus !== "verified") return { error: KYC_ERROR };

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const expiry = new Date(Date.now() + 10 * 60 * 1000);

  otpStore.set(userId, { otp, expiry });
  await sendTransactionOTP(user.email, user.name, otp, transfer);

  return { success: true };
}

export async function verifyTransferOTP(userId: string, otp: string) {
  const stored = otpStore.get(userId);
  if (!stored) return { error: "No OTP found. Please request a new code." };
  if (new Date() > stored.expiry)
    return { error: "OTP has expired. Please request a new code." };
  if (stored.otp !== otp) return { error: "Invalid OTP code." };

  otpStore.delete(userId);
  return { success: true };
}

export async function executeTransfer(params: {
  senderId: string;
  recipientAccountNumber: string;
  recipientName: string;
  bankName: string;
  amount: number;
  narration?: string;
}) {
  const { senderId, recipientAccountNumber, recipientName, bankName, amount, narration } = params;

  // Only what a transfer needs, so the KYC photos aren't loaded
  const sender = await prisma.user.findUnique({
    where: { id: senderId },
    select: {
      name: true,
      accountNumber: true,
      balance: true,
      transactionLimit: true,
      isActive: true,
      isRestricted: true,
      isSuspended: true,
      kycStatus: true,
    },
  });
  if (!sender) return { error: "Sender not found." };
  if (sender.isRestricted) return { error: "RESTRICTED" };
  if (sender.isSuspended) return { error: "SUSPENDED" };
  if (!sender.isActive) return { error: INACTIVE_ERROR };
  if (sender.kycStatus !== "verified") return { error: KYC_ERROR };
  if (sender.balance < amount) return { error: "Insufficient funds." };

  // Check transaction limit
  if (amount > sender.transactionLimit) {
    await prisma.user.update({
      where: { id: senderId },
      data: { isRestricted: true },
      select: { id: true },
    });
    return { error: "RESTRICTED" };
  }

  const referenceCode = generateReferenceCode();
  const transactionId = generateTransactionId();
  const location = "Online Banking";

  // Check if recipient is internal user
  const recipientUser = await prisma.user.findUnique({
    where: { accountNumber: recipientAccountNumber },
    select: { id: true, name: true, balance: true, isActive: true },
  });

  // Must stay above the debit, so a rejected transfer never charges the sender
  if (recipientUser && !recipientUser.isActive) {
    return { error: "This account can't receive transfers right now." };
  }

  // Check if recipient is acceptable account
  const acceptableAccount = !recipientUser
    ? await prisma.acceptableAccount.findUnique({
        where: { accountNumber: recipientAccountNumber },
      })
    : null;

  if (!recipientUser && !acceptableAccount) {
    return { error: "Account not found. Please check the account number and try again." };
  }

  if (acceptableAccount && acceptableAccount.bankName !== bankName) {
    return { error: `This account belongs to ${acceptableAccount.bankName}. Please select the correct bank.` };
  }

  // Debit sender
  const senderNewBalance = sender.balance - amount;
  await prisma.user.update({
    where: { id: senderId },
    data: { balance: senderNewBalance },
    select: { id: true },
  });

  // Save sender's transaction
  const senderTx = await prisma.transaction.create({
    data: {
      userId: senderId,
      transactionId,
      date: new Date(),
      transactionType: bankName.toLowerCase().includes("wire") ? "Wire Transfer" : "Mobile Transfer",
      status: "Debit",
      amount,
      sender: sender.name,
      receiver: recipientName,
      referenceCode,
      accountNumber: recipientAccountNumber,
      location,
      balanceAfterTransaction: senderNewBalance,
      isGenerated: false,
    },
  });

  // Credit internal recipient if found
  if (recipientUser) {
    const recipientNewBalance = recipientUser.balance + amount;
    await prisma.user.update({
      where: { id: recipientUser.id },
      data: { balance: recipientNewBalance },
      select: { id: true },
    });

    await prisma.transaction.create({
      data: {
        userId: recipientUser.id,
        transactionId: generateTransactionId(),
        date: new Date(),
        transactionType: "Mobile Transfer",
        status: "Credit",
        amount,
        sender: sender.name,
        receiver: recipientUser.name,
        referenceCode,
        accountNumber: sender.accountNumber,
        location,
        balanceAfterTransaction: recipientNewBalance,
        isGenerated: false,
      },
    });
  }

  return {
    success: true,
    transaction: senderTx,
    referenceCode,
    newBalance: senderNewBalance,
  };
}
