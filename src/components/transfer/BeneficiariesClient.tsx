"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, User, CheckCircle, Loader2 } from "lucide-react";
import type { BeneficiaryData } from "@/types";

interface Props {
  initialBeneficiaries: BeneficiaryData[];
}

export function BeneficiariesClient({ initialBeneficiaries }: Props) {
  const [beneficiaries, setBeneficiaries] = useState(initialBeneficiaries);
  const [showAdd, setShowAdd] = useState(false);
  const [accountNumber, setAccountNumber] = useState("");
  const [name, setName] = useState("");
  const [bankName, setBankName] = useState("");
  const [lookingUp, setLookingUp] = useState(false);
  const [lookedUp, setLookedUp] = useState(false);
  const [saving, setSaving] = useState(false);

  const lookupAccount = async () => {
    if (accountNumber.length < 8) return;
    setLookingUp(true);
    try {
      const res = await fetch(`/api/account-lookup?accountNumber=${accountNumber}`);
      const data = await res.json();
      if (data.found && data.name) {
        setName(data.name);
        setLookedUp(true);
      }
    } finally {
      setLookingUp(false);
    }
  };

  const addBeneficiary = async () => {
    if (!accountNumber || !name || !bankName) {
      toast.error("All fields are required.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/beneficiaries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ accountNumber, name, bankName }),
      });
      const result = await res.json();
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success("Beneficiary added.");
        setShowAdd(false);
        setAccountNumber("");
        setName("");
        setBankName("");
        setLookedUp(false);
        // Refresh
        const updated = await fetch("/api/beneficiaries").then((r) => r.json());
        setBeneficiaries(updated);
      }
    } finally {
      setSaving(false);
    }
  };

  const deleteBeneficiary = async (id: string) => {
    const res = await fetch("/api/beneficiaries", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const result = await res.json();
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("Beneficiary removed.");
      setBeneficiaries((prev) => prev.filter((b) => b.id !== id));
    }
  };

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Saved Beneficiaries ({beneficiaries.length})</CardTitle>
          <Button onClick={() => setShowAdd(true)} size="sm" className="bg-[#0F2D5E]">
            <Plus className="h-4 w-4 mr-2" />
            Add
          </Button>
        </CardHeader>
        <CardContent>
          {beneficiaries.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <User className="h-10 w-10 mx-auto mb-3 opacity-40" />
              <p className="font-medium">No beneficiaries saved</p>
              <p className="text-sm">Add recipients to skip OTP for faster transfers</p>
            </div>
          ) : (
            <div className="space-y-3">
              {beneficiaries.map((b) => (
                <div key={b.id} className="flex items-center justify-between p-4 border dark:border-gray-800 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#0F2D5E]/10 flex items-center justify-center">
                      <User className="h-5 w-5 text-[#0F2D5E] dark:text-white" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{b.name}</p>
                      <p className="text-xs text-gray-500">{b.accountNumber} · {b.bankName}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs text-[#1D9E75] border-[#1D9E75]">
                      Trusted
                    </Badge>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                      onClick={() => deleteBeneficiary(b.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Beneficiary</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Account Number</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="Enter account number"
                  value={accountNumber}
                  onChange={(e) => { setAccountNumber(e.target.value); setLookedUp(false); }}
                />
                <Button variant="outline" onClick={lookupAccount} disabled={lookingUp}>
                  {lookingUp ? <Loader2 className="h-4 w-4 animate-spin" /> : "Lookup"}
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Account Name</Label>
              <div className="relative">
                <Input
                  placeholder="Full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  readOnly={lookedUp}
                />
                {lookedUp && <CheckCircle className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#1D9E75]" />}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Bank Name</Label>
              <Input
                placeholder="Bank name"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
              />
            </div>

            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setShowAdd(false)}>Cancel</Button>
              <Button className="flex-1 bg-[#0F2D5E]" onClick={addBeneficiary} disabled={saving}>
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add Beneficiary"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
