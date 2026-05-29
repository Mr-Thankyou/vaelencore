"use client";

import { useState } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, Edit2, Save, Loader2 } from "lucide-react";

interface Account { id: string; accountNumber: string; ownerName: string; bankName: string; }
interface Bank { id: string; name: string; }
interface Settings { defaultTransactionLimit: number; }

interface Props {
  accounts: Account[];
  banks: Bank[];
  settings: Settings;
}

export function AdminSettingsClient({ accounts: initAccounts, banks: initBanks, settings: initSettings }: Props) {
  const router = useRouter();
  const [accounts, setAccounts] = useState(initAccounts);
  const [banks, setBanks] = useState(initBanks);
  const [defaultLimit, setDefaultLimit] = useState(initSettings.defaultTransactionLimit);
  const [saving, setSaving] = useState(false);

  // Account modal
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [accountForm, setAccountForm] = useState({ accountNumber: "", ownerName: "", bankName: "" });

  // Bank modal
  const [showBankModal, setShowBankModal] = useState(false);
  const [editingBank, setEditingBank] = useState<Bank | null>(null);
  const [bankName, setBankName] = useState("");

  const openAccountModal = (account?: Account) => {
    if (account) {
      setEditingAccount(account);
      setAccountForm({ accountNumber: account.accountNumber, ownerName: account.ownerName, bankName: account.bankName });
    } else {
      setEditingAccount(null);
      setAccountForm({ accountNumber: "", ownerName: "", bankName: "" });
    }
    setShowAccountModal(true);
  };

  const saveAccount = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: editingAccount ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "account", ...accountForm, id: editingAccount?.id }),
      });
      const result = await res.json();
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success(editingAccount ? "Account updated." : "Account added.");
        setShowAccountModal(false);
        router.refresh();
        const updated = await fetch("/api/admin/settings?type=accounts").then((r) => r.json());
        setAccounts(updated);
      }
    } finally {
      setSaving(false);
    }
  };

  const deleteAccount = async (id: string) => {
    const res = await fetch("/api/admin/settings", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "account", id }),
    });
    const result = await res.json();
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("Account removed.");
      setAccounts((prev) => prev.filter((a) => a.id !== id));
    }
  };

  const openBankModal = (bank?: Bank) => {
    if (bank) {
      setEditingBank(bank);
      setBankName(bank.name);
    } else {
      setEditingBank(null);
      setBankName("");
    }
    setShowBankModal(true);
  };

  const saveBank = async () => {
    if (!bankName.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: editingBank ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "bank", name: bankName, id: editingBank?.id }),
      });
      const result = await res.json();
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success(editingBank ? "Bank updated." : "Bank added.");
        setShowBankModal(false);
        const updated = await fetch("/api/admin/settings?type=banks").then((r) => r.json());
        setBanks(updated);
      }
    } finally {
      setSaving(false);
    }
  };

  const deleteBank = async (id: string) => {
    const res = await fetch("/api/admin/settings", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "bank", id }),
    });
    if ((await res.json()).error) toast.error("Failed.");
    else {
      toast.success("Bank removed.");
      setBanks((prev) => prev.filter((b) => b.id !== id));
    }
  };

  const saveSettings = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "settings", defaultTransactionLimit: defaultLimit }),
      });
      const result = await res.json();
      if (result.error) toast.error(result.error);
      else toast.success("Settings saved.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Tabs defaultValue="accounts">
        <TabsList className="grid grid-cols-3 w-full max-w-md">
          <TabsTrigger value="accounts">Accounts</TabsTrigger>
          <TabsTrigger value="banks">Banks</TabsTrigger>
          <TabsTrigger value="general">General</TabsTrigger>
        </TabsList>

        {/* Acceptable Accounts */}
        <TabsContent value="accounts">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Acceptable Accounts ({accounts.length})</CardTitle>
              <Button onClick={() => openAccountModal()} size="sm" className="bg-[#0F2D5E]">
                <Plus className="h-4 w-4 mr-1" />Add
              </Button>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b dark:border-gray-800 text-gray-500">
                      <th className="text-left py-3 font-medium">Account Number</th>
                      <th className="text-left py-3 font-medium">Owner Name</th>
                      <th className="text-left py-3 font-medium">Bank</th>
                      <th className="text-center py-3 font-medium">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {accounts.map((a) => (
                      <tr key={a.id} className="border-b last:border-0 dark:border-gray-800">
                        <td className="py-3 font-mono text-xs">{a.accountNumber}</td>
                        <td className="py-3">{a.ownerName}</td>
                        <td className="py-3 text-gray-500">{a.bankName}</td>
                        <td className="py-3 text-center">
                          <div className="flex justify-center gap-1">
                            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openAccountModal(a)}>
                              <Edit2 className="h-3.5 w-3.5" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500" onClick={() => deleteAccount(a.id)}>
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Banks */}
        <TabsContent value="banks">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">Acceptable Banks ({banks.length})</CardTitle>
              <Button onClick={() => openBankModal()} size="sm" className="bg-[#0F2D5E]">
                <Plus className="h-4 w-4 mr-1" />Add
              </Button>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {banks.map((b) => (
                  <div key={b.id} className="flex items-center justify-between p-3 border dark:border-gray-800 rounded-lg">
                    <span className="text-sm font-medium truncate">{b.name}</span>
                    <div className="flex gap-1 flex-shrink-0">
                      <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => openBankModal(b)}>
                        <Edit2 className="h-3 w-3" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-6 w-6 text-red-500" onClick={() => deleteBank(b.id)}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* General Settings */}
        <TabsContent value="general">
          <Card>
            <CardHeader><CardTitle className="text-base">App Settings</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Default Transaction Limit (USD)</Label>
                <p className="text-xs text-gray-500">Applied to new users. Existing users retain their individual limits.</p>
                <Input
                  type="number"
                  min={1}
                  value={defaultLimit}
                  onChange={(e) => setDefaultLimit(parseFloat(e.target.value) || 0)}
                  className="max-w-xs"
                />
              </div>
              <Button onClick={saveSettings} disabled={saving} className="bg-[#0F2D5E]">
                {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                Save Settings
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Account Modal */}
      <Dialog open={showAccountModal} onOpenChange={setShowAccountModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingAccount ? "Edit Account" : "Add Acceptable Account"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Account Number</Label>
              <Input value={accountForm.accountNumber} onChange={(e) => setAccountForm({ ...accountForm, accountNumber: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Owner Name</Label>
              <Input value={accountForm.ownerName} onChange={(e) => setAccountForm({ ...accountForm, ownerName: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Bank Name</Label>
              <Input value={accountForm.bankName} onChange={(e) => setAccountForm({ ...accountForm, bankName: e.target.value })} />
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setShowAccountModal(false)}>Cancel</Button>
              <Button className="flex-1 bg-[#0F2D5E]" onClick={saveAccount} disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Bank Modal */}
      <Dialog open={showBankModal} onOpenChange={setShowBankModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingBank ? "Edit Bank" : "Add Bank"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Bank Name</Label>
              <Input value={bankName} onChange={(e) => setBankName(e.target.value)} />
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setShowBankModal(false)}>Cancel</Button>
              <Button className="flex-1 bg-[#0F2D5E]" onClick={saveBank} disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
