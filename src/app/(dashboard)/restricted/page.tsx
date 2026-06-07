import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Mail } from "lucide-react";

export default async function RestrictedPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Card className="w-full max-w-lg border-amber-200 dark:border-amber-800">
        <CardContent className="pt-8 pb-8 text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-amber-100 dark:bg-amber-950 flex items-center justify-center mx-auto">
            <AlertTriangle className="h-8 w-8 text-amber-600 dark:text-amber-400" />
          </div>

          <div>
            <h1 className="text-xl font-bold text-amber-700 dark:text-amber-300">
              Transaction Restricted
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              Your account requires attention
            </p>
          </div>

          <div className="bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 rounded-lg p-5 text-left space-y-3">
            <p className="text-sm font-medium">Dear Valued Customer,</p>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Your account has been flagged due to a transaction that exceeded
              the international transfer limit set on your account.
            </p>
            <p className="text-sm font-medium">
              To resolve this issue and restore full account functionality,
              please:
            </p>
            <ul className="text-sm text-gray-600 dark:text-gray-300 space-y-1 list-none">
              <li>• Contact our customer support team</li>
              <li>• Visit the nearest VaelenCore branch</li>
              <li>• Email us at vaelencore.support@gmail.com</li>
            </ul>
          </div>

          <div className="text-xs text-gray-500 space-y-1">
            <p>
              Reference:{" "}
              <span className="font-mono font-medium">
                {session.user.accountNumber}
              </span>
            </p>
          </div>

          <Button
            asChild
            className="bg-amber-600 hover:bg-amber-700 text-white"
          >
            <a href="mailto:vaelencore.support@gmail.com">
              <Mail className="mr-2 h-4 w-4" />
              Email Support
            </a>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
