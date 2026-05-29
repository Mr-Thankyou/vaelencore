import Link from "next/link";
import { ThemeToggle } from "@/components/shared/ThemeToggle";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#F5F7FA] dark:bg-gray-950 flex flex-col">
      <header className="border-b bg-white dark:bg-gray-900 px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#0F2D5E] flex items-center justify-center">
            <span className="text-white font-bold text-sm">V</span>
          </div>
          <span className="font-bold text-[#0F2D5E] dark:text-white text-xl">
            VaelenCore
          </span>
        </Link>
        <ThemeToggle />
      </header>
      <main className="flex-1 flex items-center justify-center p-4">
        {children}
      </main>
      <footer className="text-center py-4 text-sm text-gray-500">
        © 2026 VaelenCore.{" "}
        {/*Academic Project — Not a real financial service.*/}
      </footer>
    </div>
  );
}
