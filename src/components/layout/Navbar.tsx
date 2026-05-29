"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  Menu,
  LogOut,
  User,
  LayoutDashboard,
  ArrowLeftRight,
  History,
  BookOpen,
  Settings,
  Users,
} from "lucide-react";
import { useSession } from "@/hooks/useSession";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const userNav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/transfer", label: "Transfer", icon: ArrowLeftRight },
  { href: "/transactions", label: "Transactions", icon: History },
  { href: "/beneficiaries", label: "Beneficiaries", icon: BookOpen },
  { href: "/profile", label: "Profile", icon: User },
];

const adminNav = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

export function Navbar() {
  const { user } = useSession();
  const pathname = usePathname();
  const isAdmin = user?.role === "admin";
  const nav = isAdmin ? adminNav : userNav;
  const [open, setOpen] = useState(false);
  const [avatarSrc, setAvatarSrc] = useState<string | null>(null);

  const fetchAvatar = useCallback(async () => {
    if (!user?.id) return;
    try {
      const res = await fetch("/api/profile");
      const data = await res.json();
      setAvatarSrc(data?.profileImage || null);
    } catch {
      // silently ignore — initials fallback handles it
    }
  }, [user?.id]);

  useEffect(() => {
    fetchAvatar();
    window.addEventListener("profile-updated", fetchAvatar);
    return () => window.removeEventListener("profile-updated", fetchAvatar);
  }, [fetchAvatar]);

  const initials =
    user?.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) || "U";

  return (
    <header className="sticky top-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 px-4 lg:px-6 h-16 flex items-center justify-between">
      <div className="flex items-center gap-4">
        {/* Mobile menu */}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="lg:hidden">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent
            side="left"
            className="w-64 bg-[#0F2D5E] text-white p-0"
          >
            <div className="p-6 border-b border-white/10">
              <Link
                href={isAdmin ? "/admin" : "/dashboard"}
                className="flex items-center gap-3"
                onClick={() => setOpen(false)}
              >
                <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
                  <span className="font-bold text-sm">V</span>
                </div>
                <span className="font-bold text-lg">VaelenCore</span>
              </Link>
            </div>
            <nav className="p-4 space-y-1">
              {nav.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                    pathname === href
                      ? "bg-white/20 text-white"
                      : "text-white/70 hover:bg-white/10 hover:text-white",
                  )}
                >
                  <Icon className="h-5 w-5" />
                  {label}
                </Link>
              ))}
            </nav>
            <div className="absolute bottom-4 left-0 right-0 p-4 border-t border-white/10">
              <button
                onClick={() => {
                  setOpen(false);
                  signOut({ callbackUrl: "/login" });
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-white/70 hover:bg-white/10 hover:text-white"
              >
                <LogOut className="h-5 w-5" />
                Sign Out
              </button>
            </div>
          </SheetContent>
        </Sheet>

        <span className="font-semibold text-[#0F2D5E] dark:text-white lg:hidden">
          VaelenCore
        </span>
      </div>

      <div className="flex items-center gap-3">
        <ThemeToggle />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-9 w-9 rounded-full">
              <Avatar className="h-9 w-9">
                <AvatarImage src={avatarSrc || undefined} alt={user?.name || ""} />
                <AvatarFallback className="bg-[#0F2D5E] text-white text-xs">
                  {initials}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <div className="px-2 py-1.5">
              <p className="text-sm font-medium">{user?.name}</p>
              <p className="text-xs text-gray-500">{user?.email}</p>
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/profile">
                <User className="mr-2 h-4 w-4" />
                Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="text-red-600"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
