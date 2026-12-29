"use client";

import { useState } from "react";
import Link from "next/link";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search, ExternalLink, ShieldAlert, Lock, CheckCircle } from "lucide-react";

interface User {
  id: string;
  name: string;
  email: string;
  accountNumber: string;
  balance: number;
  role: string;
  isActive: boolean;
  kycStatus: string;
  isRestricted: boolean;
  isSuspended: boolean;
  isInvited: boolean;
  createdAt: Date | string;
}

interface Props {
  users: User[];
}

export function AdminUsersClient({ users }: Props) {
  const [search, setSearch] = useState("");

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.accountNumber.includes(search)
  );

  return (
    <Card>
      <CardContent className="pt-4">
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search by name, email, or account..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Desktop table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b dark:border-gray-800 text-gray-500">
                <th className="text-left py-3 font-medium">User</th>
                <th className="text-left py-3 font-medium">Account</th>
                <th className="text-right py-3 font-medium">Balance</th>
                <th className="text-center py-3 font-medium">Role</th>
                <th className="text-center py-3 font-medium">Status</th>
                <th className="text-left py-3 font-medium">Joined</th>
                <th className="text-center py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((user) => (
                <tr key={user.id} className="border-b last:border-0 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <td className="py-3">
                    <div>
                      <p className="font-medium">{user.name}</p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                    </div>
                  </td>
                  <td className="py-3 font-mono text-xs">{user.accountNumber}</td>
                  <td className="py-3 text-right font-semibold">{formatCurrency(user.balance)}</td>
                  <td className="py-3 text-center">
                    <Badge variant={user.role === "admin" ? "default" : "secondary"} className={user.role === "admin" ? "bg-[#0F2D5E]" : ""}>
                      {user.role}
                    </Badge>
                  </td>
                  <td className="py-3 text-center">
                    {user.isSuspended ? (
                      <Badge variant="destructive" className="flex items-center gap-1 w-fit mx-auto">
                        <Lock className="h-3 w-3" />Suspended
                      </Badge>
                    ) : user.isRestricted ? (
                      <Badge className="bg-amber-500 flex items-center gap-1 w-fit mx-auto">
                        <ShieldAlert className="h-3 w-3" />Restricted
                      </Badge>
                    ) : !user.isActive ? (
                      <Badge variant="secondary" className="w-fit mx-auto">Inactive</Badge>
                    ) : (
                      <Badge className="bg-[#1D9E75] flex items-center gap-1 w-fit mx-auto">
                        <CheckCircle className="h-3 w-3" />Active
                      </Badge>
                    )}
                    {user.isInvited && (
                      <Badge variant="outline" className="mt-1">Invited</Badge>
                    )}
                    {user.kycStatus === "pending" && (
                      <Badge variant="outline" className="mt-1">KYC pending</Badge>
                    )}
                  </td>
                  <td className="py-3 text-xs text-gray-500">{formatDate(user.createdAt)}</td>
                  <td className="py-3 text-center">
                    <Button asChild variant="ghost" size="icon" className="h-8 w-8">
                      <Link href={`/admin/users/${user.id}`}>
                        <ExternalLink className="h-4 w-4" />
                      </Link>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile cards */}
        <div className="md:hidden space-y-3">
          {filtered.map((user) => (
            <Link key={user.id} href={`/admin/users/${user.id}`}>
              <div className="border dark:border-gray-800 rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <p className="font-medium">{user.name}</p>
                    <p className="text-xs text-gray-500">{user.email}</p>
                  </div>
                  <span className="font-bold text-[#1D9E75]">{formatCurrency(user.balance)}</span>
                </div>
                <div className="flex gap-2">
                  <Badge variant={user.role === "admin" ? "default" : "secondary"}>{user.role}</Badge>
                  {user.isSuspended && <Badge variant="destructive">Suspended</Badge>}
                  {user.isRestricted && !user.isSuspended && <Badge className="bg-amber-500">Restricted</Badge>}
                  {!user.isActive && <Badge variant="secondary">Inactive</Badge>}
                  {user.isInvited && <Badge variant="outline">Invited</Badge>}
                  {user.kycStatus === "pending" && <Badge variant="outline">KYC pending</Badge>}
                </div>
              </div>
            </Link>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-8 text-gray-500">No users found</div>
        )}
      </CardContent>
    </Card>
  );
}
