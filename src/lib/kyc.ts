import { prisma } from "@/lib/db";
import { sendKycDecisionEmail } from "@/lib/email";
import type { KycDetails } from "@/validations/kyc.schema";

export async function submitKyc(userId: string, details: KycDetails) {
  const submitted = await prisma.$transaction(async (tx) => {
    const { count } = await tx.user.updateMany({
      where: { id: userId, kycStatus: { in: ["not_started", "rejected"] } },
      data: { kycStatus: "pending", kycDetails: details },
    });
    if (count === 0) return false;
    await tx.kycEvent.create({ data: { userId, action: "submitted" } });
    return true;
  });

  if (!submitted) return { error: "Your verification is already pending or complete." };
  return { success: true };
}

export async function reviewKyc(
  userId: string,
  decision: "approve" | "reject",
  reason: string | undefined,
  reviewer: string,
) {
  const approved = decision === "approve";

  // Matching on "pending" stops two admins from deciding the same submission
  const user = await prisma.$transaction(async (tx) => {
    const { count } = await tx.user.updateMany({
      where: { id: userId, kycStatus: "pending" },
      data: { kycStatus: approved ? "verified" : "rejected" },
    });
    if (count === 0) return null;
    const updated = await tx.user.findUniqueOrThrow({ where: { id: userId } });
    await tx.kycEvent.create({
      data: {
        userId,
        action: approved ? "approved" : "rejected",
        reason: approved ? null : reason,
        reviewer,
      },
    });
    return updated;
  });

  if (!user) return { error: "This user has no pending verification." };
  const emailSent = await sendKycDecisionEmail(user.email, user.name, approved, reason);
  return { success: true, emailSent };
}

/** The admin's "KYC Verified" checkbox, which overrides the review. */
export async function setKycVerified(userId: string, verified: boolean, reviewer: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user || (user.kycStatus === "verified") === verified) return;

  await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: { kycStatus: verified ? "verified" : "not_started" },
    }),
    prisma.kycEvent.create({
      data: {
        userId,
        action: verified ? "marked verified" : "marked unverified",
        reviewer,
      },
    }),
  ]);

  // Someone waiting on a review was told the result would come by email
  if (verified && user.kycStatus === "pending") {
    await sendKycDecisionEmail(user.email, user.name, true);
  }
}
