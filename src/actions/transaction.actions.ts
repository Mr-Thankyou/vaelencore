"use server";

import { prisma } from "@/lib/db";

export async function getTransactions(userId: string, limit = 50, days = 30) {
  const since = new Date();
  since.setDate(since.getDate() - days);

  return prisma.transaction.findMany({
    where: { userId, date: { gte: since } },
    orderBy: { date: "desc" },
    take: limit,
  });
}

export async function getAllTransactions(userId: string) {
  return prisma.transaction.findMany({
    where: { userId },
    orderBy: { date: "desc" },
  });
}

export async function getTransactionById(id: string, userId: string) {
  return prisma.transaction.findFirst({
    where: { id, userId },
  });
}
