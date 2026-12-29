"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Loader2, Save, Wand2 } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import { TransactionTable } from "@/components/transactions/TransactionTable";
import type { TransactionData } from "@/types";
import { AdminKycReview, type KycEventData } from "@/components/admin/AdminKycReview";
import type { StoredKycDetails } from "@/validations/kyc.schema";

const TRANSACTION_TYPES = [
  "Bank Withdrawal",
  "Bank Deposit",
  "Mobile Transfer",
  "Wire Transfer",
];

interface User {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  accountNumber: string;
  balance: number;
  role: string;
  isActive: boolean;
  kycStatus: string;
  kycDetails?: StoredKycDetails | null;
  kycEvents: KycEventData[];
  isRestricted: boolean;
  isSuspended: boolean;
  isLoginRestricted: boolean; // New field for login restriction
  transactionLimit: number;
  transactions: TransactionData[];
  beneficiaries: {
    id: string;
    name: string;
    accountNumber: string;
    bankName: string;
  }[];
}

export function AdminUserDetailClient({ user }: { user: User }) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [transactions, setTransactions] = useState<TransactionData[]>(
    user.transactions,
  );

  const [savedKyc, setSavedKyc] = useState(user.kycStatus === "verified");

  // Edit form state
  const [form, setForm] = useState({
    name: user.name,
    email: user.email,
    phone: user.phone ?? "",
    address: user.address ?? "",
    balance: user.balance,
    role: user.role,
    password: "",
    pin: "",
    transactionLimit: user.transactionLimit,
    isActive: user.isActive,
    kycVerified: user.kycStatus === "verified",
    isRestricted: user.isRestricted,
    isSuspended: user.isSuspended,
    isLoginRestricted: user.isLoginRestricted, // New field for login restriction
  });

  // Generate transactions form
  const [genForm, setGenForm] = useState({
    startDate: "",
    endDate: "",
    count: 50,
    minAmount: 100,
    maxAmount: 5000,
    types: [...TRANSACTION_TYPES],
  });

  const saveUser = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          // Omitted unless changed, so saving an old page can't undo a review
          kycVerified:
            form.kycVerified === savedKyc ? undefined : form.kycVerified,
        }),
      });
      const result = await res.json();
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success("User updated successfully.");
        setSavedKyc(form.kycVerified);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  };

  const generateTransactions = async () => {
    if (!genForm.startDate || !genForm.endDate) {
      toast.error("Please select start and end dates.");
      return;
    }
    if (genForm.types.length === 0) {
      toast.error("Select at least one transaction type.");
      return;
    }
    setGenerating(true);
    try {
      const res = await fetch("/api/admin/generate-transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...genForm, userId: user.id }),
      });
      const result = await res.json();
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success(`Generated ${result.count} transactions successfully.`);
        router.refresh();
      }
    } finally {
      setGenerating(false);
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    const res = await fetch(`/api/admin/transactions/${id}`, {
      method: "DELETE",
    });
    const result = await res.json();
    if (result.error) {
      toast.error(result.error);
    } else {
      setTransactions((prev) => prev.filter((tx) => tx.id !== id));
      toast.success("Transaction deleted.");
    }
  };

  const toggleType = (type: string) => {
    setGenForm((prev) => ({
      ...prev,
      types: prev.types.includes(type)
        ? prev.types.filter((t) => t !== type)
        : [...prev.types, type],
    }));
  };

  return (
    <Tabs defaultValue="edit">
      <TabsList className="grid grid-cols-5">
        <TabsTrigger value="edit">Edit</TabsTrigger>
        <TabsTrigger value="transactions">
          Transactions ({transactions.length})
        </TabsTrigger>
        <TabsTrigger value="kyc">KYC</TabsTrigger>
        <TabsTrigger value="generate">Generate</TabsTrigger>
        <TabsTrigger value="beneficiaries">Beneficiaries</TabsTrigger>
      </TabsList>

      {/* Edit Tab */}
      <TabsContent value="edit">
        <Card>
          <CardContent className="pt-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Address</Label>
                <Input
                  value={form.address}
                  onChange={(e) =>
                    setForm({ ...form, address: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Balance (USD)</Label>
                <Input
                  type="number"
                  value={form.balance}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      balance: parseFloat(e.target.value) || 0,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Transaction Limit (USD)</Label>
                <Input
                  type="number"
                  value={form.transactionLimit}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      transactionLimit: parseFloat(e.target.value) || 0,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Role</Label>
                <Select
                  value={form.role}
                  onValueChange={(v) => setForm({ ...form, role: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="user">User</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>New Password (leave blank to keep)</Label>
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Set/Reset PIN (4 digits, leave blank to keep)</Label>
                <Input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="••••"
                  value={form.pin}
                  onChange={(e) =>
                    setForm({ ...form, pin: e.target.value.replace(/\D/g, "") })
                  }
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-6 pt-2">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="kyc-verified"
                  checked={form.kycVerified}
                  onCheckedChange={(v) =>
                    setForm({ ...form, kycVerified: !!v })
                  }
                />
                <Label
                  htmlFor="kyc-verified"
                  className="text-[#1D9E75] font-medium"
                >
                  KYC Verified
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="inactive"
                  checked={!form.isActive}
                  onCheckedChange={(v) => setForm({ ...form, isActive: !v })}
                />
                <Label htmlFor="inactive" className="text-gray-500 font-medium">
                  Account Inactive
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="restricted"
                  checked={form.isRestricted}
                  onCheckedChange={(v) =>
                    setForm({ ...form, isRestricted: !!v })
                  }
                />
                <Label
                  htmlFor="restricted"
                  className="text-amber-600 font-medium"
                >
                  Transaction Limit Violation
                </Label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="suspended"
                  checked={form.isSuspended}
                  onCheckedChange={(v) =>
                    setForm({ ...form, isSuspended: !!v })
                  }
                />
                <Label htmlFor="suspended" className="text-red-600 font-medium">
                  Account Suspended
                </Label>
              </div>

              <div className="flex items-center gap-2">
                <Checkbox
                  id="login-restricted"
                  checked={form.isLoginRestricted}
                  onCheckedChange={(v) =>
                    setForm({ ...form, isLoginRestricted: !!v })
                  }
                />
                <Label
                  htmlFor="login-restricted"
                  className="text-red-600 font-medium"
                >
                  Login Restricted
                </Label>
              </div>
            </div>

            <Button
              onClick={saveUser}
              disabled={saving}
              className="bg-[#0F2D5E]"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              Save Changes
            </Button>
          </CardContent>
        </Card>
      </TabsContent>

      {/* KYC Tab */}
      <TabsContent value="kyc">
        <AdminKycReview
          userId={user.id}
          status={user.kycStatus}
          details={user.kycDetails}
          events={user.kycEvents}
          onReviewed={(verified) => {
            setSavedKyc(verified);
            setForm((prev) => ({ ...prev, kycVerified: verified }));
            router.refresh();
          }}
        />
      </TabsContent>

      {/* Transactions Tab */}
      <TabsContent value="transactions">
        <TransactionTable
          transactions={transactions}
          onDelete={handleDeleteTransaction}
        />
      </TabsContent>

      {/* Generate Tab */}
      <TabsContent value="generate">
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Wand2 className="h-5 w-5" />
              Generate Transaction History
            </CardTitle>
            <p className="text-sm text-gray-500">
              Deletes existing generated transactions and creates new ones.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Start Date</Label>
                <Input
                  type="date"
                  value={genForm.startDate}
                  onChange={(e) =>
                    setGenForm({ ...genForm, startDate: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>End Date</Label>
                <Input
                  type="date"
                  value={genForm.endDate}
                  onChange={(e) =>
                    setGenForm({ ...genForm, endDate: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Number of Transactions</Label>
                <Input
                  type="number"
                  min={1}
                  max={500}
                  value={genForm.count}
                  onChange={(e) =>
                    setGenForm({
                      ...genForm,
                      count: parseInt(e.target.value) || 1,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Min Amount (USD)</Label>
                <Input
                  type="number"
                  min={1}
                  value={genForm.minAmount}
                  onChange={(e) =>
                    setGenForm({
                      ...genForm,
                      minAmount: parseFloat(e.target.value) || 1,
                    })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Max Amount (USD)</Label>
                <Input
                  type="number"
                  min={1}
                  value={genForm.maxAmount}
                  onChange={(e) =>
                    setGenForm({
                      ...genForm,
                      maxAmount: parseFloat(e.target.value) || 1,
                    })
                  }
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Transaction Types</Label>
              <div className="grid grid-cols-2 gap-2">
                {TRANSACTION_TYPES.map((type) => (
                  <div key={type} className="flex items-center gap-2">
                    <Checkbox
                      id={type}
                      checked={genForm.types.includes(type)}
                      onCheckedChange={() => toggleType(type)}
                    />
                    <Label htmlFor={type} className="text-sm">
                      {type}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <Button
              onClick={generateTransactions}
              disabled={generating}
              className="bg-[#1D9E75] hover:bg-[#178a63]"
            >
              {generating ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <Wand2 className="h-4 w-4 mr-2" />
              )}
              Generate Transactions
            </Button>
          </CardContent>
        </Card>
      </TabsContent>

      {/* Beneficiaries Tab */}
      <TabsContent value="beneficiaries">
        <Card>
          <CardContent className="pt-6">
            {user.beneficiaries.length === 0 ? (
              <p className="text-gray-500 text-sm text-center py-8">
                No beneficiaries saved
              </p>
            ) : (
              <div className="space-y-3">
                {user.beneficiaries.map((b) => (
                  <div
                    key={b.id}
                    className="flex items-center justify-between p-3 border dark:border-gray-800 rounded-lg"
                  >
                    <div>
                      <p className="font-medium text-sm">{b.name}</p>
                      <p className="text-xs text-gray-500">
                        {b.accountNumber} · {b.bankName}
                      </p>
                    </div>
                    <Badge
                      variant="outline"
                      className="text-[#1D9E75] border-[#1D9E75]"
                    >
                      Trusted
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
