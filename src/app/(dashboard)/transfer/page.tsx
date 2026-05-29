import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { TransferForm } from "@/components/transfer/TransferForm";
import { hasUserSetPin } from "@/actions/profile.actions";

export default async function TransferPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  if (session.user.isRestricted) redirect("/restricted");
  if (session.user.isSuspended) redirect("/suspended");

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
