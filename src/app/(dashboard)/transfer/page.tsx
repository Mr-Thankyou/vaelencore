import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { TransferForm } from "@/components/transfer/TransferForm";
import { hasUserSetPin } from "@/actions/profile.actions";
import { prisma } from "@/lib/db";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Mail } from "lucide-react";
import { getInactiveAccountMailto } from "@/lib/inactive-email";

export default async function TransferPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (session.user.isRestricted) redirect("/restricted");
  if (session.user.isSuspended) redirect("/suspended");

  const account = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { isActive: true, kycStatus: true, name: true, accountNumber: true },
  });
  if (!account) redirect("/login");

  if (!account.isActive) {
    const mailtoHref = getInactiveAccountMailto(account.name, account.accountNumber);

    return (
      <Card className="max-w-xl mx-auto">
        <CardContent className="py-8 text-center space-y-2">
          <h1 className="text-xl font-bold text-[#0F2D5E] dark:text-white">Account Inactive</h1>
          <p className="text-gray-500 text-sm">
            You can still view your account, but you can&apos;t send or receive
            money while it is inactive.
          </p>
          {mailtoHref && (
            <Button asChild className="mt-4 bg-[#0F2D5E] hover:bg-[#0a1f42] text-white">
              <a href={mailtoHref}>
                <Mail className="mr-2 h-4 w-4" />
                Email Customer Care
              </a>
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  if (account.kycStatus !== "verified") {
    const pending = account.kycStatus === "pending";
    return (
      <Card className="max-w-xl mx-auto">
        <CardContent className="py-8 text-center space-y-2">
          <h1 className="text-xl font-bold text-[#0F2D5E] dark:text-white">
            {pending ? "Verification Pending" : "Verification Required"}
          </h1>
          <p className="text-gray-500 text-sm">
            {pending
              ? "You can receive money now. You can send money once your verification is approved. We will email you the result."
              : "You can receive money now. Complete identity verification to send money."}
          </p>
          <Button asChild className="mt-4 bg-[#0F2D5E] hover:bg-[#0a1f42] text-white">
            <Link href="/profile?tab=kyc">{pending ? "View Status" : "Verify Now"}</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  const userPin = await hasUserSetPin(session.user.id);

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F2D5E] dark:text-white">Send Money</h1>
        <p className="text-gray-500 text-sm">Transfer funds to any account</p>
      </div>
      <TransferForm userId={session.user.id} userPin={userPin} balance={session.user.balance} />
    </div>
  );
}
