"use client";

import { useState, useEffect, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { transferSchema, type TransferInput } from "@/validations/transfer.schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import { CheckCircle, Loader2, Lock, ShieldCheck } from "lucide-react";
import { useSession } from "@/hooks/useSession";

interface Bank {
  id: string;
  name: string;
}

interface Props {
  userId: string;
  userPin: boolean;
  balance: number;
}

type Step = "form" | "otp" | "pin" | "success";

export function TransferForm({ userId, userPin, balance }: Props) {
  const router = useRouter();
  const { update } = useSession();

  const [banks, setBanks] = useState<Bank[]>([]);
  const [lookingUp, setLookingUp] = useState(false);
  const [lookedUpName, setLookedUpName] = useState<string | null>(null);
  const [lookedUpBank, setLookedUpBank] = useState<string | null>(null);
  const [isBeneficiary, setIsBeneficiary] = useState(false);
  const [step, setStep] = useState<Step>("form");
  const [otpValue, setOtpValue] = useState("");
  const [pinValue, setPinValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [successData, setSuccessData] = useState<{ referenceCode: string; amount: number } | null>(null);
  const [formData, setFormData] = useState<TransferInput | null>(null);
  const [selectedBank, setSelectedBank] = useState("");

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<TransferInput>({
    resolver: zodResolver(transferSchema),
  });

  const accountNumber = watch("accountNumber");

  // Fetch banks from the acceptable banks API
  useEffect(() => {
    fetch("/api/transfer/banks").then((r) => r.json()).then((data: Bank[]) => {
      if (Array.isArray(data)) setBanks(data);
    }).catch(() => {});
  }, []);

  const lookupAccount = useCallback(async (num: string) => {
    if (num.length < 8) return;
    setLookingUp(true);
    try {
      const res = await fetch(`/api/account-lookup?accountNumber=${num}`);
      const data = await res.json();
      if (data.found && data.name) {
        setLookedUpName(data.name);
        setValue("receiverName", data.name);
        if (data.bankName) {
          setLookedUpBank(data.bankName);
          setSelectedBank(data.bankName);
          setValue("bankName", data.bankName);
        } else {
          setLookedUpBank(null);
        }
      } else {
        setLookedUpName(null);
        setLookedUpBank(null);
      }

      // Check if beneficiary
      const bRes = await fetch(`/api/beneficiaries/check?accountNumber=${num}`);
      const bData = await bRes.json();
      setIsBeneficiary(!!bData.isBeneficiary);
    } finally {
      setLookingUp(false);
    }
  }, [setValue]);

  useEffect(() => {
    if (accountNumber && accountNumber.length >= 8) {
      const timer = setTimeout(() => lookupAccount(accountNumber), 700);
      return () => clearTimeout(timer);
    }
  }, [accountNumber, lookupAccount]);

  const onSubmit = async (data: TransferInput) => {
    if (data.amount > balance) {
      toast.error("Insufficient balance.");
      return;
    }
    if (!userPin) {
      toast.error("You must set a transaction PIN before transferring. Go to Profile → PIN.");
      return;
    }
    setFormData(data);

    if (isBeneficiary) {
      setStep("pin");
    } else {
      // Send OTP
      const res = await fetch("/api/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "send",
          bankName: data.bankName,
          accountNumber: data.accountNumber,
          receiverName: data.receiverName,
          amount: formatCurrency(data.amount),
        }),
      });
      const result = await res.json();
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success("Verification code sent to your email.");
        setStep("otp");
      }
    }
  };

  const verifyOTP = async () => {
    if (otpValue.length !== 6) {
      toast.error("Please enter the 6-digit code.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify", otp: otpValue }),
      });
      const result = await res.json();
      if (result.error) {
        toast.error(result.error);
      } else {
        setStep("pin");
      }
    } finally {
      setLoading(false);
    }
  };

  const executeTransfer = async () => {
    if (pinValue.length !== 4) {
      toast.error("Please enter your 4-digit PIN.");
      return;
    }
    if (!formData) return;
    setLoading(true);

    try {
      const res = await fetch("/api/transfer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          bankName: selectedBank,
          pin: pinValue,
        }),
      });
      const result = await res.json();

      if (result.error === "RESTRICTED") {
        await update({ isRestricted: true });
        router.push("/restricted");
        return;
      }
      if (result.error === "SUSPENDED") {
        router.push("/suspended");
        return;
      }
      if (result.error) {
        toast.error(result.error);
        setStep("form");
        setPinValue("");
      } else {
        setSuccessData({ referenceCode: result.referenceCode, amount: formData.amount });
        await update({ balance: result.newBalance });
        setStep("success");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-2">
              <Label>Bank</Label>
              <Select
                value={selectedBank}
                disabled={!!lookedUpBank}
                onValueChange={(v) => { setSelectedBank(v); setValue("bankName", v); }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select bank" />
                </SelectTrigger>
                <SelectContent className="max-h-64">
                  {banks.map((b) => (
                    <SelectItem key={b.id} value={b.name}>{b.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {lookedUpBank && (
                <p className="text-xs text-[#1D9E75]">Bank auto-detected and locked for this account.</p>
              )}
              {errors.bankName && <p className="text-sm text-red-500">{errors.bankName.message}</p>}
            </div>

            <div className="space-y-2">
              <Label>Account Number</Label>
              <div className="relative">
                <Input
                  placeholder="Enter account number"
                  {...register("accountNumber")}
                />
                {lookingUp && (
                  <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-gray-400" />
                )}
              </div>
              {errors.accountNumber && <p className="text-sm text-red-500">{errors.accountNumber.message}</p>}
            </div>

            <div className="space-y-2">
              <Label>Recipient Name</Label>
              <div className="relative">
                <Input
                  placeholder="Recipient full name"
                  {...register("receiverName")}
                  readOnly={!!lookedUpName}
                  className={lookedUpName ? "bg-gray-50 dark:bg-gray-800" : ""}
                />
                {lookedUpName && (
                  <CheckCircle className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#1D9E75]" />
                )}
              </div>
              {isBeneficiary && (
                <Badge className="bg-[#1D9E75] text-white text-xs">
                  Saved Beneficiary — OTP skipped
                </Badge>
              )}
              {errors.receiverName && <p className="text-sm text-red-500">{errors.receiverName.message}</p>}
            </div>

            <div className="space-y-2">
              <Label>Amount (USD)</Label>
              <Input
                type="number"
                step="0.01"
                placeholder="0.00"
                {...register("amount", { valueAsNumber: true })}
              />
              <p className="text-xs text-gray-500">Available: {formatCurrency(balance)}</p>
              {errors.amount && <p className="text-sm text-red-500">{errors.amount.message}</p>}
            </div>

            <div className="space-y-2">
              <Label>Narration (optional)</Label>
              <Input placeholder="What is this for?" {...register("narration")} />
            </div>

            <Button type="submit" className="w-full bg-[#0F2D5E] hover:bg-[#0a1f42] text-white">
              <ShieldCheck className="mr-2 h-4 w-4" />
              Proceed to Verification
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* OTP Modal */}
      <Dialog open={step === "otp"} onOpenChange={() => {}}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Enter Verification Code</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              A 6-digit code has been sent to your email address. Enter it below to continue.
            </p>
            <Input
              placeholder="Enter 6-digit code"
              maxLength={6}
              value={otpValue}
              onChange={(e) => setOtpValue(e.target.value.replace(/\D/g, ""))}
              className="text-center text-2xl tracking-widest"
            />
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setStep("form")}>
                Cancel
              </Button>
              <Button className="flex-1 bg-[#0F2D5E]" onClick={verifyOTP} disabled={loading}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Verify"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* PIN Modal */}
      <Dialog open={step === "pin"} onOpenChange={() => {}}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lock className="h-5 w-5" />
              Enter Transaction PIN
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Enter your 4-digit PIN to authorize this transfer.
            </p>
            {formData && (
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 text-sm">
                <div className="flex justify-between"><span>To:</span><span className="font-medium">{formData.receiverName}</span></div>
                <div className="flex justify-between"><span>Amount:</span><span className="font-bold text-[#1D9E75]">{formatCurrency(formData.amount)}</span></div>
              </div>
            )}
            <Input
              type="password"
              inputMode="numeric"
              placeholder="••••"
              maxLength={4}
              value={pinValue}
              onChange={(e) => setPinValue(e.target.value.replace(/\D/g, ""))}
              className="text-center text-2xl tracking-widest"
            />
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => { setStep("form"); setPinValue(""); }}>
                Cancel
              </Button>
              <Button className="flex-1 bg-[#0F2D5E]" onClick={executeTransfer} disabled={loading}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirm Transfer"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Success Modal */}
      <Dialog open={step === "success"} onOpenChange={() => {}}>
        <DialogContent className="sm:max-w-md">
          <div className="text-center space-y-4 py-4">
            <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-950 flex items-center justify-center mx-auto">
              <CheckCircle className="h-8 w-8 text-[#1D9E75]" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#0F2D5E] dark:text-white">Transfer Successful!</h2>
              <p className="text-gray-500 text-sm mt-1">Your money is on its way</p>
            </div>
            {successData && (
              <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 text-left space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Amount:</span>
                  <span className="font-bold text-[#1D9E75]">{formatCurrency(successData.amount)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Reference:</span>
                  <span className="font-mono text-xs">{successData.referenceCode}</span>
                </div>
              </div>
            )}
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => router.push("/transactions")}>
                View History
              </Button>
              <Button className="flex-1 bg-[#0F2D5E]" onClick={() => { setStep("form"); router.refresh(); }}>
                New Transfer
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
