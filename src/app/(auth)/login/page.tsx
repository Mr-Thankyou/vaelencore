"use client";

import { useState, Suspense, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { loginSchema, type LoginInput } from "@/validations/auth.schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Eye, EyeOff, Lock, Mail, ShieldAlert } from "lucide-react";

// const SUPPORT_EMAIL = "vaelencore.support@gmail.com";
const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL;

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reason = searchParams.get("reason");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showRestrictedDialog, setShowRestrictedDialog] = useState(false);

  useEffect(() => {
    if (reason === "login-restricted") {
      setShowRestrictedDialog(true);
    }
  }, [reason]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data: LoginInput) => {
    setLoading(true);
    try {
      const result = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (result?.error) {
        if (result.code === "EMAIL_NOT_VERIFIED") {
          toast.error("Please verify your email before logging in.");
        } else if (result.code === "LOGIN_RESTRICTED") {
          setShowRestrictedDialog(true);
        } else {
          toast.error("Invalid email or password.");
        }
      } else {
        sessionStorage.setItem("justLoggedIn", "1");
        toast.success("Welcome back!");
        router.push("/dashboard");
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  };

  const mailtoHref = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
    "Account Verification Request - Login Restricted",
  )}&body=${encodeURIComponent(
    "Hello,\n\nI am attempting to sign in to my online banking account and received a security restriction notice. Please help verify my identity and restore access.\n\nAccount email: [Enter the email registered with the account]\n\nThank you.",
  )}`;

  return (
    <>
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-[#0F2D5E] dark:text-white">
            Sign In
          </CardTitle>
          <CardDescription>
            {reason === "inactivity"
              ? "You were logged out due to inactivity. Please sign in again."
              : "Enter your credentials to access your account"}
          </CardDescription>
          {reason === "inactivity" && (
            <div className="bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-md p-3 text-sm text-amber-700 dark:text-amber-300 mt-2">
              Session expired due to inactivity
            </div>
          )}
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  className="pl-10"
                  {...register("email")}
                />
              </div>
              {errors.email && (
                <p className="text-sm text-red-500">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="pl-10 pr-10"
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-sm text-red-500">
                  {errors.password.message}
                </p>
              )}
            </div>

            <div className="flex justify-end">
              <Link
                href="/forgot-password"
                className="text-sm text-[#1D9E75] hover:underline"
              >
                Forgot password?
              </Link>
            </div>

            <Button
              type="submit"
              className="w-full bg-[#0F2D5E] hover:bg-[#0a1f42] text-white"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Sign In"}
            </Button>

            <p className="text-center text-sm text-gray-600 dark:text-gray-400">
              Don&apos;t have an account?{" "}
              <Link
                href="/register"
                className="text-[#1D9E75] hover:underline font-medium"
              >
                Create account
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>

      <Dialog
        open={showRestrictedDialog}
        onOpenChange={setShowRestrictedDialog}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-950">
              <ShieldAlert className="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
            <DialogTitle className="text-center text-lg mt-2">
              Security Alert: New Login Detected
            </DialogTitle>
            <DialogDescription className="text-center">
              Dear Customer,
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 text-sm text-gray-700 dark:text-gray-300">
            <p>
              We detected activity on your online banking profile from an
              unrecognized device or location. As a precaution, access to your
              online banking has been temporarily restricted until your identity
              is verified.
            </p>
            <p>
              You can try signing in again, or contact our support team to
              verify your identity and restore access. We apologize for any
              inconvenience and appreciate your understanding.
            </p>
            <div className="bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-md p-3">
              <p className="font-medium text-amber-800 dark:text-amber-300 mb-1">
                For your security:
              </p>
              <ul className="list-disc list-inside space-y-1 text-amber-700 dark:text-amber-400">
                <li>
                  Never share your password or one-time verification codes.
                </li>
                <li>
                  Always verify you are using our official website or app.
                </li>
              </ul>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-500">
              Thank you for helping us keep your account secure.
              <br />
              Customer Security Department
            </p>
          </div>

          <DialogFooter className="flex-col sm:flex-col gap-2">
            <Button asChild className="w-full bg-[#0F2D5E] hover:bg-[#0a1f42]">
              <a href={mailtoHref}>Contact Support to Verify Identity</a>
            </Button>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => setShowRestrictedDialog(false)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
