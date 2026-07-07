// import { auth } from "@/lib/auth";
// import { redirect } from "next/navigation";
// import { Card, CardContent } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Lock, Mail } from "lucide-react";

// export default async function SuspendedPage() {
//   const session = await auth();
//   if (!session?.user?.id) redirect("/login");

//   return (
//     <div className="flex items-center justify-center min-h-[60vh]">
//       <Card className="w-full max-w-lg border-red-200 dark:border-red-900">
//         <CardContent className="pt-8 pb-8 text-center space-y-5">
//           <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-950 flex items-center justify-center mx-auto">
//             <Lock className="h-8 w-8 text-red-600 dark:text-red-400" />
//           </div>

//           <div>
//             <h1 className="text-xl font-bold text-red-700 dark:text-red-300">
//               Account Suspended
//             </h1>
//             <p className="text-gray-500 text-sm mt-1">
//               Your account has been temporarily suspended
//             </p>
//           </div>

//           <div className="bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded-lg p-5 text-left space-y-3">
//             <p className="text-sm font-medium">Dear Valued Customer,</p>
//             <p className="text-sm text-gray-600 dark:text-gray-300">
//               This transaction cannot be completed because your account is
//               currently under suspension.
//             </p>
//             <p className="text-sm text-gray-600 dark:text-gray-300">
//               Please visit the nearest VaelenCore branch or contact our customer
//               care team to resolve this issue.
//             </p>
//             <p className="text-sm">
//               Email:{" "}
//               <a
//                 href="mailto:vaelencore.support@gmail.com"
//                 className="text-[#1D9E75] hover:underline"
//               >
//                 vaelencore.support@gmail.com
//               </a>
//             </p>
//           </div>

//           <Button asChild className="bg-red-600 hover:bg-red-700 text-white">
//             <a href="mailto:vaelencore.support@gmail.com">
//               <Mail className="mr-2 h-4 w-4" />
//               Email Us
//             </a>
//           </Button>
//         </CardContent>
//       </Card>
//     </div>
//   );
// }

import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Lock, Mail } from "lucide-react";

const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL!;
const MAILTO_HREF = `mailto:${SUPPORT_EMAIL}`;

export default async function SuspendedPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Card className="w-full max-w-lg border-red-200 dark:border-red-900">
        <CardContent className="pt-8 pb-8 text-center space-y-5">
          <div className="w-16 h-16 rounded-full bg-red-100 dark:bg-red-950 flex items-center justify-center mx-auto">
            <Lock className="h-8 w-8 text-red-600 dark:text-red-400" />
          </div>

          <div>
            <h1 className="text-xl font-bold text-red-700 dark:text-red-300">
              Account Suspended
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              Your account has been temporarily suspended
            </p>
          </div>

          <div className="bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded-lg p-5 text-left space-y-3">
            <p className="text-sm font-medium">Dear Valued Customer,</p>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              This transaction cannot be completed because your account is
              currently under suspension.
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Please visit the nearest VaelenCore branch or contact our customer
              care team to resolve this issue.
            </p>
            <p className="text-sm">
              Email:{" "}
              <a href={MAILTO_HREF} className="text-[#1D9E75] hover:underline">
                {SUPPORT_EMAIL}
              </a>
            </p>
          </div>

          <Button asChild className="bg-red-600 hover:bg-red-700 text-white">
            <a href={MAILTO_HREF}>
              <Mail className="mr-2 h-4 w-4" />
              Email Us
            </a>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
