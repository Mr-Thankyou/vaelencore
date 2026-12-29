export const dynamic = "force-dynamic";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { InactiveAccountDialog } from "@/components/shared/InactiveAccountDialog";
import { getInactiveAccountMailto } from "@/lib/inactive-email";
import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ArrowLeftRight,
  CreditCard,
  Eye,
  TrendingUp,
  Users,
  Activity,
} from "lucide-react";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  if (session.user.isRestricted) redirect("/restricted");
  if (session.user.isSuspended) redirect("/suspended");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { balance: true, name: true, accountNumber: true, transactionLimit: true, isActive: true },
  });

  const recentTransactions = await prisma.transaction.findMany({
    where: { userId: session.user.id },
    orderBy: { date: "desc" },
    take: 5,
  });

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const stats = await prisma.transaction.aggregate({
    where: { userId: session.user.id, date: { gte: thirtyDaysAgo } },
    _sum: { amount: true },
    _count: true,
  });

  const credits = await prisma.transaction.aggregate({
    where: { userId: session.user.id, date: { gte: thirtyDaysAgo }, status: "Credit" },
    _sum: { amount: true },
  });

  const debits = await prisma.transaction.aggregate({
    where: { userId: session.user.id, date: { gte: thirtyDaysAgo }, status: "Debit" },
    _sum: { amount: true },
  });

  return (
    <div className="space-y-6">
      {user && !user.isActive && (
        <InactiveAccountDialog mailtoHref={getInactiveAccountMailto(user.name, user.accountNumber)} />
      )}
      <div>
        <h1 className="text-2xl font-bold text-[#0F2D5E] dark:text-white">
          Welcome back, {user?.name?.split(" ")[0]}
        </h1>
        <p className="text-gray-500 text-sm">Here&apos;s your account overview</p>
      </div>

      {/* Balance Card */}
      <div className="bg-gradient-to-br from-[#0F2D5E] to-[#1a4a8a] rounded-2xl p-6 text-white shadow-lg">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-white/70">Available Balance</span>
          <CreditCard className="h-5 w-5 text-white/50" />
        </div>
        <div className="text-4xl font-bold mb-1">{formatCurrency(user?.balance || 0)}</div>
        <div className="flex items-center justify-between mt-4">
          <span className="text-xs text-white/60">Account: {user?.accountNumber}</span>
          <Badge className={`${user?.isActive ? "bg-[#1D9E75]" : "bg-gray-500"} text-white text-xs`}>
            {user?.isActive ? "Active" : "Inactive"}
          </Badge>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 mb-1">Money In (30d)</p>
                <p className="text-lg font-bold text-[#1D9E75]">
                  {formatCurrency(credits._sum.amount || 0)}
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-950 flex items-center justify-center">
                <ArrowDownLeft className="h-5 w-5 text-[#1D9E75]" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 mb-1">Money Out (30d)</p>
                <p className="text-lg font-bold text-red-500">
                  {formatCurrency(debits._sum.amount || 0)}
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-950 flex items-center justify-center">
                <ArrowUpRight className="h-5 w-5 text-red-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 mb-1">Transactions (30d)</p>
                <p className="text-lg font-bold text-[#0F2D5E] dark:text-white">
                  {stats._count}
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-950 flex items-center justify-center">
                <Activity className="h-5 w-5 text-[#0F2D5E] dark:text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Button asChild className="bg-[#0F2D5E] hover:bg-[#0a1f42] text-white h-auto py-4 flex-col gap-2">
          <Link href="/transfer">
            <ArrowLeftRight className="h-5 w-5" />
            <span className="text-sm">Transfer</span>
          </Link>
        </Button>
        <Button asChild variant="outline" className="h-auto py-4 flex-col gap-2">
          <Link href="/transactions">
            <Eye className="h-5 w-5" />
            <span className="text-sm">History</span>
          </Link>
        </Button>
        <Button asChild variant="outline" className="h-auto py-4 flex-col gap-2">
          <Link href="/beneficiaries">
            <Users className="h-5 w-5" />
            <span className="text-sm">Beneficiaries</span>
          </Link>
        </Button>
        <Button asChild variant="outline" className="h-auto py-4 flex-col gap-2">
          <Link href="/profile">
            <TrendingUp className="h-5 w-5" />
            <span className="text-sm">Profile</span>
          </Link>
        </Button>
      </div>

      {/* Recent Transactions */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-base font-semibold">Recent Transactions</CardTitle>
          <Button asChild variant="ghost" size="sm">
            <Link href="/transactions" className="text-[#1D9E75] text-sm">View all</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {recentTransactions.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Activity className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No transactions yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentTransactions.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between py-2 border-b last:border-0 dark:border-gray-800">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${
                      tx.status === "Credit" ? "bg-green-100 dark:bg-green-950" : "bg-red-100 dark:bg-red-950"
                    }`}>
                      {tx.status === "Credit"
                        ? <ArrowDownLeft className="h-4 w-4 text-[#1D9E75]" />
                        : <ArrowUpRight className="h-4 w-4 text-red-500" />
                      }
                    </div>
                    <div>
                      <div className="text-sm font-medium">
                        {tx.transactionType}
                      </div>
                      <p className="text-xs text-gray-500">{formatDate(tx.date)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-semibold ${tx.status === "Credit" ? "text-[#1D9E75]" : "text-red-500"}`}>
                      {tx.status === "Credit" ? "+" : "-"}{formatCurrency(tx.amount)}
                    </p>
                    <Badge variant="outline" className="text-xs">
                      {tx.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
