"use server";

import { prisma } from "@/lib/db";
import bcrypt from "bcryptjs";

export async function updateProfile(
  userId: string,
  data: {
    name?: string;
    phone?: string;
    address?: string;
    profileImage?: string;
  }
) {
  // Pick fields explicitly: data comes from the request body, and passing it
  // through would let users change their own balance, role or KYC status
  const { name, phone, address, profileImage } = data;
  await prisma.user.update({
    where: { id: userId },
    data: { name, phone, address, profileImage },
  });
  return { success: true };
}

export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string
) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return { error: "User not found." };

  const isMatch = await bcrypt.compare(currentPassword, user.password);
  if (!isMatch) return { error: "Current password is incorrect." };

  const hashed = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({ where: { id: userId }, data: { password: hashed } });

  return { success: true };
}

export async function hasUserSetPin(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { pin: true } });
  return !!user?.pin;
}

export async function getUserProfile(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      address: true,
      accountNumber: true,
      balance: true,
      profileImage: true,
      pin: true,
      createdAt: true,
      kycStatus: true,
      kycEvents: {
        where: { action: "rejected" },
        orderBy: { createdAt: "desc" },
        take: 1,
        select: { reason: true },
      },
    },
  });
}
