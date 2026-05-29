"use server";

import { prisma } from "@/lib/db";

export async function getBeneficiaries(userId: string) {
  return prisma.beneficiary.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
}

export async function addBeneficiary(
  userId: string,
  data: { name: string; accountNumber: string; bankName: string }
) {
  const existing = await prisma.beneficiary.findFirst({
    where: { userId, accountNumber: data.accountNumber },
  });
  if (existing) return { error: "This beneficiary is already in your list." };

  await prisma.beneficiary.create({ data: { userId, ...data } });
  return { success: true };
}

export async function deleteBeneficiary(id: string, userId: string) {
  await prisma.beneficiary.deleteMany({ where: { id, userId } });
  return { success: true };
}

export async function isBeneficiary(userId: string, accountNumber: string) {
  const found = await prisma.beneficiary.findFirst({
    where: { userId, accountNumber },
  });
  return !!found;
}
