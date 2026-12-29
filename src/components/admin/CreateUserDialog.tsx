"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Plus, Trash2, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { formatCurrency } from "@/lib/utils";
import { OPENING_TRANSACTION_TYPES } from "@/validations/admin.schema";

const EMPTY_FORM = {
  name: "",
  email: "",
  phone: "",
  transactionLimit: "",
  isInactive: false,
  isRestricted: false,
  isSuspended: false,
  isLoginRestricted: false,
};

interface Payment {
  id: string;
  sender: string;
  amount: string;
  transactionType: string;
  date: string;
}

const FIELDS = [
  { key: "name", label: "Full name", type: "text", required: true },
  { key: "email", label: "Email", type: "email", required: true },
  { key: "phone", label: "Phone", type: "tel", required: true },
  { key: "transactionLimit", label: "Transaction limit (USD)", type: "number", required: false },
] as const;

// Same labels as the edit form
const FLAGS = [
  { key: "isInactive", label: "Account Inactive" },
  { key: "isRestricted", label: "Transaction Limit Violation" },
  { key: "isSuspended", label: "Account Suspended" },
  { key: "isLoginRestricted", label: "Login Restricted" },
] as const;

/** The current local time in the format a datetime-local input expects. */
function localNow() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}

export function CreateUserDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [payments, setPayments] = useState<Payment[]>([]);

  const startingBalance = payments.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

  const addPayment = () =>
    setPayments((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${prev.length}`,
        sender: "",
        amount: "",
        transactionType: OPENING_TRANSACTION_TYPES[0],
        date: localNow(),
      },
    ]);

  const updatePayment = (id: string, changes: Partial<Payment>) =>
    setPayments((prev) => prev.map((p) => (p.id === id ? { ...p, ...changes } : p)));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { isInactive, transactionLimit, ...rest } = form;
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...rest,
          isActive: !isInactive,
          transactionLimit: transactionLimit ? Number(transactionLimit) : undefined,
          openingTransactions: payments.map((p) => ({
            sender: p.sender,
            amount: Number(p.amount),
            transactionType: p.transactionType,
            // Sent as UTC, because the server may be in another timezone
            date: new Date(p.date).toISOString(),
          })),
        }),
      });
      const result = await res.json();
      if (result.error) {
        toast.error(result.error);
        return;
      }
      if (result.emailSent) {
        toast.success(`Account created. Invite sent to ${form.email}.`);
      } else {
        toast.warning("Account created, but the invite email failed. Use Resend invite.");
      }
      setForm(EMPTY_FORM);
      setPayments([]);
      setOpen(false);
      router.refresh();
    } catch {
      toast.error("Could not confirm the account was created. Check the list before retrying.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-[#0F2D5E] hover:bg-[#0a1f42] text-white">
          <UserPlus className="h-4 w-4 mr-2" />
          Create user
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create user</DialogTitle>
          <DialogDescription>
            They get an email with their account number and a link to create a password.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {FIELDS.map(({ key, label, type, required }) => (
              <div key={key} className="space-y-2">
                <Label htmlFor={`new-${key}`}>{label}</Label>
                <Input
                  id={`new-${key}`}
                  type={type}
                  required={required}
                  min={type === "number" ? 0 : undefined}
                  step={type === "number" ? "any" : undefined}
                  placeholder={required ? undefined : "Default from settings"}
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                />
              </div>
            ))}
          </div>

          <div className="space-y-3 border dark:border-gray-800 rounded-lg p-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium">
                  Starting balance: {formatCurrency(startingBalance)}
                </p>
                <p className="text-xs text-gray-500">
                  The total of the payments below. They appear in the user&apos;s transaction history.
                </p>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={addPayment} disabled={payments.length >= 50}>
                <Plus className="h-4 w-4 mr-1" />
                Add payment
              </Button>
            </div>
            {payments.map((p, i) => (
              <div key={p.id} className="grid grid-cols-1 sm:grid-cols-2 gap-2 border-t dark:border-gray-800 pt-3">
                <Input
                  aria-label={`Payment ${i + 1} received from`}
                  placeholder="Received from, e.g. Jane Doe"
                  required
                  minLength={2}
                  value={p.sender}
                  onChange={(e) => updatePayment(p.id, { sender: e.target.value })}
                />
                <Input
                  aria-label={`Payment ${i + 1} amount in USD`}
                  type="number"
                  placeholder="Amount (USD)"
                  required
                  min={0.01}
                  step={0.01}
                  value={p.amount}
                  onChange={(e) => updatePayment(p.id, { amount: e.target.value })}
                />
                <Select
                  value={p.transactionType}
                  onValueChange={(v) => updatePayment(p.id, { transactionType: v })}
                >
                  <SelectTrigger aria-label={`Payment ${i + 1} type`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {OPENING_TRANSACTION_TYPES.map((type) => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="flex gap-2">
                  <Input
                    aria-label={`Payment ${i + 1} date`}
                    type="datetime-local"
                    required
                    value={p.date}
                    onChange={(e) => updatePayment(p.id, { date: e.target.value })}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove payment ${i + 1}`}
                    onClick={() => setPayments((prev) => prev.filter((x) => x.id !== p.id))}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {FLAGS.map(({ key, label }) => (
              <div key={key} className="flex items-center gap-2">
                <Checkbox
                  id={`new-${key}`}
                  checked={form[key]}
                  onCheckedChange={(v) => setForm({ ...form, [key]: !!v })}
                />
                <Label htmlFor={`new-${key}`}>{label}</Label>
              </div>
            ))}
          </div>
          {form.isLoginRestricted && (
            <p className="text-sm text-amber-600">
              They can create a password but can&apos;t log in until you remove this.
            </p>
          )}
          <Button type="submit" disabled={saving} className="w-full bg-[#0F2D5E] hover:bg-[#0a1f42] text-white">
            {saving && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
            Create and send invite
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
