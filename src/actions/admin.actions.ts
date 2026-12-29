"use server";

import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";
import { setKycVerified } from "@/lib/kyc";
import { generateTransactionHistory } from "@/lib/generate-transactions";
import type {
  EditUserInput,
  GenerateTransactionsInput,
} from "@/validations/admin.schema";

export async function getAllUsers() {
  const users = await prisma.user.findMany({
    select: {
      inviteTokenHash: true,
      id: true,
      name: true,
      email: true,
      accountNumber: true,
      balance: true,
      role: true,
      isActive: true,
      kycStatus: true,
      isRestricted: true,
      isSuspended: true,
      transactionLimit: true,
      createdAt: true,
      profileImage: true,
      phone: true,
    },
    orderBy: { createdAt: "desc" },
  });
  return users.map(({ inviteTokenHash, ...user }) => ({
    ...user,
    isInvited: !!inviteTokenHash,
  }));
}

export async function getAdminUserDetail(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      transactions: { orderBy: { date: "desc" } },
      beneficiaries: true,
      kycEvents: { orderBy: { createdAt: "desc" } },
    },
  });
  if (!user) return null;

  // This object is sent to the browser, so leave the secrets out
  return {
    ...user,
    isInvited: !!user.inviteTokenHash,
    password: undefined,
    pin: undefined,
    verificationToken: undefined,
    resetPasswordToken: undefined,
    inviteTokenHash: undefined,
  };
}

export async function updateUser(
  userId: string,
  data: EditUserInput,
  reviewer: string,
) {
  const updateData: Record<string, unknown> = {
    name: data.name,
    email: data.email,
    phone: data.phone,
    address: data.address,
    balance: data.balance,
    role: data.role,
    transactionLimit: data.transactionLimit,
    isActive: data.isActive,
    isRestricted: data.isRestricted,
    isSuspended: data.isSuspended,
    isLoginRestricted: data.isLoginRestricted,
  };

  if (data.password) {
    updateData.password = await bcrypt.hash(data.password, 12);
  }

  if (data.pin) {
    updateData.pin = await bcrypt.hash(data.pin, 12);
  }

  await prisma.user.update({ where: { id: userId }, data: updateData });
  if (data.kycVerified !== undefined) {
    await setKycVerified(userId, data.kycVerified, reviewer);
  }
  return { success: true };
}

export async function adminGenerateTransactions(
  data: GenerateTransactionsInput,
) {
  const user = await prisma.user.findUnique({ where: { id: data.userId } });
  if (!user) return { error: "User not found." };

  const count = await generateTransactionHistory({
    userId: data.userId,
    startDate: new Date(data.startDate),
    endDate: new Date(data.endDate),
    count: data.count,
    minAmount: data.minAmount,
    maxAmount: data.maxAmount,
    types: data.types,
    startingBalance: user.balance,
    userName: user.name,
  });

  return { success: true, count };
}

export async function deleteTransaction(transactionId: string) {
  await prisma.transaction.delete({ where: { id: transactionId } });
  return { success: true };
}

export async function getAcceptableAccounts() {
  return prisma.acceptableAccount.findMany({ orderBy: { createdAt: "desc" } });
}

export async function addAcceptableAccount(data: {
  accountNumber: string;
  ownerName: string;
  bankName: string;
}) {
  const existing = await prisma.acceptableAccount.findUnique({
    where: { accountNumber: data.accountNumber },
  });
  if (existing) return { error: "Account number already exists." };

  await prisma.acceptableAccount.create({ data });
  return { success: true };
}

export async function updateAcceptableAccount(
  id: string,
  data: { accountNumber: string; ownerName: string; bankName: string },
) {
  await prisma.acceptableAccount.update({ where: { id }, data });
  return { success: true };
}

export async function deleteAcceptableAccount(id: string) {
  await prisma.acceptableAccount.delete({ where: { id } });
  return { success: true };
}

export async function getAcceptableBanksAdmin() {
  return prisma.acceptableBank.findMany({ orderBy: { name: "asc" } });
}

export async function addAcceptableBank(name: string) {
  const existing = await prisma.acceptableBank.findUnique({ where: { name } });
  if (existing) return { error: "Bank already exists." };

  await prisma.acceptableBank.create({ data: { name } });
  return { success: true };
}

export async function updateAcceptableBank(id: string, name: string) {
  await prisma.acceptableBank.update({ where: { id }, data: { name } });
  return { success: true };
}

export async function deleteAcceptableBank(id: string) {
  await prisma.acceptableBank.delete({ where: { id } });
  return { success: true };
}

export async function getAppSettings() {
  const settings = await prisma.appSettings.findFirst();
  return settings || { defaultTransactionLimit: 10000 };
}

export async function updateAppSettings(defaultTransactionLimit: number) {
  const existing = await prisma.appSettings.findFirst();
  if (existing) {
    await prisma.appSettings.update({
      where: { id: existing.id },
      data: { defaultTransactionLimit },
    });
  } else {
    await prisma.appSettings.create({ data: { defaultTransactionLimit } });
  }
  return { success: true };
}
