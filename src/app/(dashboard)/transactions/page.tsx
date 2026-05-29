export const dynamic = "force-dynamic";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getTransactions } from "@/actions/transaction.actions";
import { TransactionTable } from "@/components/transactions/TransactionTable";

export default async function TransactionsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const transactions = await getTransactions(session.user.id, 100, 30);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F2D5E] dark:text-white">Transaction History</h1>
        <p className="text-gray-500 text-sm">Last 30 days of transactions</p>
      </div>
      <TransactionTable transactions={transactions} />
    </div>
  );
}
