"use client";

import { useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useSession } from "next-auth/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Camera, Save, Loader2, CreditCard, Lock } from "lucide-react";
import { KycPanel } from "@/components/kyc/KycPanel";
import { formatCurrency } from "@/lib/utils";
import { changePinSchema, setPinSchema, type ChangePinInput, type SetPinInput } from "@/validations/auth.schema";

interface Profile {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  accountNumber: string;
  balance: number;
  profileImage?: string | null;
  kycStatus: string;
  kycEvents: { reason: string | null }[];
}

interface Props {
  profile: Profile;
  hasPin: boolean;
  initialTab: string;
}

export function ProfileClient({ profile, hasPin, initialTab }: Props) {
  const { update } = useSession();
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState(profile.name);
  const [phone, setPhone] = useState(profile.phone || "");
  const [address, setAddress] = useState(profile.address || "");
  const [profileImage, setProfileImage] = useState(profile.profileImage || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const [localHasPin, setLocalHasPin] = useState(hasPin);

  const { register: registerChangePin, handleSubmit: handleChangePinSubmit, formState: { errors: changePinErrors }, reset: resetChangePin } = useForm<ChangePinInput>({
    resolver: zodResolver(changePinSchema),
  });

  const { register: registerSetPin, handleSubmit: handleSetPinSubmit, formState: { errors: setPinErrors }, reset: resetSetPin } = useForm<SetPinInput>({
    resolver: zodResolver(setPinSchema),
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setProfileImage(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const saveProfile = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "updateProfile", data: { name, phone, address, profileImage } }),
      });
      const result = await res.json();
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success("Profile updated.");
        await update({ name });
        window.dispatchEvent(new CustomEvent("profile-updated"));
      }
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async () => {
    if (!currentPassword || !newPassword) {
      toast.error("Both fields are required.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "changePassword", currentPassword, newPassword }),
      });
      const result = await res.json();
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success("Password changed.");
        setCurrentPassword("");
        setNewPassword("");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleSetPin = async (data: SetPinInput) => {
    setSaving(true);
    try {
      const res = await fetch("/api/auth/set-pin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: data.pin }),
      });
      const result = await res.json();
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success("PIN set successfully.");
        resetSetPin();
        setLocalHasPin(true);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleChangePin = async (data: ChangePinInput) => {
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "changePin", currentPin: data.currentPin, newPin: data.newPin }),
      });
      const result = await res.json();
      if (result.error) {
        toast.error(result.error);
      } else {
        toast.success("PIN changed successfully.");
        resetChangePin();
      }
    } finally {
      setSaving(false);
    }
  };

  const initials = name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div className="space-y-4">
      {/* Account Info Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Avatar className="h-16 w-16">
                <AvatarImage src={profileImage || undefined} />
                <AvatarFallback className="bg-[#0F2D5E] text-white text-xl">{initials}</AvatarFallback>
              </Avatar>
              <button
                onClick={() => fileRef.current?.click()}
                className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-[#1D9E75] flex items-center justify-center"
              >
                <Camera className="h-3 w-3 text-white" />
              </button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
            </div>
            <div>
              <p className="font-bold text-lg">{name}</p>
              <p className="text-gray-500 text-sm">{profile.email}</p>
              <Badge className="bg-[#1D9E75] text-white text-xs mt-1">Email Verified</Badge>
            </div>
          </div>
          <div className="mt-4 p-3 bg-[#0F2D5E]/5 dark:bg-white/5 rounded-lg flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-[#0F2D5E] dark:text-white/70" />
              <span className="text-sm text-gray-600 dark:text-gray-400">Account</span>
              <span className="font-mono font-medium">{profile.accountNumber}</span>
            </div>
            <span className="font-bold text-[#1D9E75]">{formatCurrency(profile.balance)}</span>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue={initialTab}>
        <TabsList className="grid grid-cols-4">
          <TabsTrigger value="info">Info</TabsTrigger>
          <TabsTrigger value="password">Password</TabsTrigger>
          <TabsTrigger value="pin">PIN</TabsTrigger>
          <TabsTrigger value="kyc">KYC</TabsTrigger>
        </TabsList>

        <TabsContent value="kyc">
          <KycPanel
            status={profile.kycStatus}
            rejectionReason={profile.kycEvents[0]?.reason}
          />
        </TabsContent>

        <TabsContent value="info">
          <Card>
            <CardHeader><CardTitle className="text-sm font-semibold">Personal Information</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Full Name</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Email (read-only)</Label>
                <Input value={profile.email} disabled className="opacity-60" />
              </div>
              <div className="space-y-2">
                <Label>Phone</Label>
                <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 234 567 8900" />
              </div>
              <div className="space-y-2">
                <Label>Address</Label>
                <Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street address" />
              </div>
              <Button onClick={saveProfile} disabled={saving} className="bg-[#0F2D5E] w-full">
                {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                Save Changes
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="password">
          <Card>
            <CardHeader><CardTitle className="text-sm font-semibold">Change Password</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Current Password</Label>
                <Input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>New Password</Label>
                <Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
              </div>
              <Button onClick={changePassword} disabled={saving} className="bg-[#0F2D5E] w-full">
                {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Lock className="h-4 w-4 mr-2" />}
                Update Password
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pin">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold">
                {localHasPin ? "Change Transaction PIN" : "Set Transaction PIN"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!localHasPin ? (
                <form onSubmit={handleSetPinSubmit(handleSetPin)} className="space-y-4">
                  <div className="space-y-2">
                    <Label>New PIN</Label>
                    <Input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      placeholder="••••"
                      {...registerSetPin("pin")}
                      className="text-center tracking-widest"
                    />
                    {setPinErrors.pin && <p className="text-sm text-red-500">{setPinErrors.pin.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label>Confirm PIN</Label>
                    <Input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      placeholder="••••"
                      {...registerSetPin("confirmPin")}
                      className="text-center tracking-widest"
                    />
                    {setPinErrors.confirmPin && <p className="text-sm text-red-500">{setPinErrors.confirmPin.message}</p>}
                  </div>
                  <Button type="submit" disabled={saving} className="bg-[#0F2D5E] w-full">
                    {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Lock className="h-4 w-4 mr-2" />}
                    Set PIN
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleChangePinSubmit(handleChangePin)} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Current PIN</Label>
                    <Input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      placeholder="••••"
                      {...registerChangePin("currentPin")}
                      className="text-center tracking-widest"
                    />
                    {changePinErrors.currentPin && <p className="text-sm text-red-500">{changePinErrors.currentPin.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label>New PIN</Label>
                    <Input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      placeholder="••••"
                      {...registerChangePin("newPin")}
                      className="text-center tracking-widest"
                    />
                    {changePinErrors.newPin && <p className="text-sm text-red-500">{changePinErrors.newPin.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label>Confirm New PIN</Label>
                    <Input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      placeholder="••••"
                      {...registerChangePin("confirmPin")}
                      className="text-center tracking-widest"
                    />
                    {changePinErrors.confirmPin && <p className="text-sm text-red-500">{changePinErrors.confirmPin.message}</p>}
                  </div>
                  <Button type="submit" disabled={saving} className="bg-[#0F2D5E] w-full">
                    {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Lock className="h-4 w-4 mr-2" />}
                    Update PIN
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
