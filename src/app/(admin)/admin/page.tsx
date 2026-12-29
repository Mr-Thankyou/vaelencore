export const dynamic = "force-dynamic";
import { prisma } from "@/lib/db";
import { formatCurrency } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Activity, DollarSign, ShieldAlert } from "lucide-react";

export default async function AdminPage() {
  const [userCount, txCount, restricted, suspended, inactive, notInGoodStanding] = await Promise.all([
    prisma.user.count({ where: { role: "user" } }),
    prisma.transaction.count(),
    prisma.user.count({ where: { isRestricted: true } }),
    prisma.user.count({ where: { isSuspended: true } }),
    prisma.user.count({ where: { isActive: false } }),
    // One query, so a user with several flags is only subtracted once
    prisma.user.count({
      where: {
        role: "user",
        OR: [{ isRestricted: true }, { isSuspended: true }, { isActive: false }],
      },
    }),
  ]);

  const totalBalance = await prisma.user.aggregate({ _sum: { balance: true } });

  const stats = [
    { label: "Total Users", value: userCount, icon: Users, color: "text-[#0F2D5E]", bg: "bg-[#0F2D5E]/10" },
    { label: "Total Transactions", value: txCount, icon: Activity, color: "text-[#1D9E75]", bg: "bg-[#1D9E75]/10" },
    { label: "Total Balance", value: formatCurrency(totalBalance._sum.balance || 0), icon: DollarSign, color: "text-amber-600", bg: "bg-amber-100 dark:bg-amber-950" },
    { label: "Flagged Accounts", value: restricted + suspended, icon: ShieldAlert, color: "text-red-600", bg: "bg-red-100 dark:bg-red-950" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F2D5E] dark:text-white">Admin Dashboard</h1>
        <p className="text-gray-500 text-sm">System overview</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 mb-1">{label}</p>
                  <p className={`text-2xl font-bold ${color}`}>{value}</p>
                </div>
                <div className={`w-12 h-12 rounded-full ${bg} flex items-center justify-center`}>
                  <Icon className={`h-6 w-6 ${color}`} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle className="text-base">Account Status</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between items-center py-2 border-b dark:border-gray-800">
              <span className="text-sm text-gray-600">Active Users</span>
              <span className="font-semibold text-[#1D9E75]">{userCount - notInGoodStanding}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b dark:border-gray-800">
              <span className="text-sm text-gray-600">Inactive Accounts</span>
              <span className="font-semibold text-gray-500">{inactive}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b dark:border-gray-800">
              <span className="text-sm text-gray-600">Restricted Accounts</span>
              <span className="font-semibold text-amber-600">{restricted}</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-sm text-gray-600">Suspended Accounts</span>
              <span className="font-semibold text-red-600">{suspended}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Quick Links</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {[
              { href: "/admin/users", label: "Manage Users" },
              { href: "/admin/settings", label: "Acceptable Accounts" },
              { href: "/admin/settings?tab=banks", label: "Acceptable Banks" },
              { href: "/admin/settings?tab=general", label: "App Settings" },
            ].map(({ href, label }) => (
              <a key={href} href={href} className="block p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 text-sm text-[#0F2D5E] dark:text-white font-medium transition-colors">
                → {label}
              </a>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
