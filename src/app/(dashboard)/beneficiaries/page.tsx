import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getBeneficiaries } from "@/actions/beneficiary.actions";
import { BeneficiariesClient } from "@/components/transfer/BeneficiariesClient";

export default async function BeneficiariesPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const beneficiaries = await getBeneficiaries(session.user.id);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F2D5E] dark:text-white">Beneficiaries</h1>
        <p className="text-gray-500 text-sm">Manage your saved recipients</p>
      </div>
      <BeneficiariesClient initialBeneficiaries={beneficiaries} />
    </div>
  );
}
