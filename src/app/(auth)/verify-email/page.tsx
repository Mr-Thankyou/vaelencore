"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { verifyEmail } from "@/actions/auth.actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, XCircle, Loader2 } from "lucide-react";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("No verification token provided.");
      return;
    }

    verifyEmail(token).then((result) => {
      if (result.error) {
        setStatus("error");
        setMessage(result.error);
      } else {
        setStatus("success");
        setMessage("Your email has been verified. You can now log in.");
        setTimeout(() => router.push("/login"), 3000);
      }
    });
  }, [token, router]);

  return (
    <Card className="w-full max-w-md shadow-lg text-center">
      <CardHeader>
        <div className="flex justify-center mb-4">
          {status === "loading" && <Loader2 className="h-16 w-16 animate-spin text-[#1D9E75]" />}
          {status === "success" && <CheckCircle className="h-16 w-16 text-[#1D9E75]" />}
          {status === "error" && <XCircle className="h-16 w-16 text-red-500" />}
        </div>
        <CardTitle className="text-2xl font-bold text-[#0F2D5E] dark:text-white">
          {status === "loading" && "Verifying..."}
          {status === "success" && "Email Verified!"}
          {status === "error" && "Verification Failed"}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-gray-600 dark:text-gray-400">{message}</p>
        {status === "success" && (
          <p className="text-sm text-gray-500">Redirecting to login in 3 seconds...</p>
        )}
        {status !== "loading" && (
          <Button asChild className="bg-[#0F2D5E] hover:bg-[#0a1f42] text-white">
            <Link href="/login">Go to Login</Link>
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <VerifyEmailContent />
    </Suspense>
  );
}
