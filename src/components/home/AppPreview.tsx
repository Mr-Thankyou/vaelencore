import {
  ArrowDownLeft,
  ArrowUpRight,
  Bell,
  History,
  Nfc,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const RECENT_ACTIVITY = [
  {
    name: "Jane Doe",
    type: "Mobile Transfer",
    amount: "+$100.00",
    credit: true,
  },
  {
    name: "Daniel Hayes",
    type: "Mobile Transfer",
    amount: "-$4.50",
    credit: false,
  },
  {
    name: "John Brooks",
    type: "Wire Transfer",
    amount: "+$2,400.00",
    credit: true,
  },
];

const ACTIONS = [
  { icon: ArrowUpRight, label: "Send" },
  { icon: Users, label: "Saved" },
  { icon: History, label: "History" },
];

const STEPS = [
  {
    num: "01",
    title: "Create Account",
    desc: "Sign up in minutes with your email. Instant account number assigned.",
  },
  {
    num: "02",
    title: "Verify Identity",
    desc: "Confirm your email, complete KYC with your details, and set your secure transaction PIN.",
  },
  {
    num: "03",
    title: "Start Banking",
    desc: "Transfer funds, manage beneficiaries, and track transactions in real-time.",
  },
];

function BankCard({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex aspect-[1.586] flex-col justify-between rounded-2xl bg-gradient-to-br from-[#FFB45C] via-[#F47C5D] to-[#C8456C] p-5 text-white shadow-2xl",
        className,
      )}
    >
      <div className="flex items-start justify-between">
        <span className="font-bold">VaelenCore</span>
        <Nfc className="h-6 w-6" />
      </div>
      <div>
        <p className="font-mono text-base tracking-widest">•••• •••• 0000</p>
        <div className="mt-2 flex justify-between text-xs font-medium">
          <span>VIRTUAL CARD</span>
          <span>VALID THRU 12/30</span>
        </div>
      </div>
    </div>
  );
}

/** A drawing of the app with sample data, hidden from screen readers. */
export function PhonePreview() {
  return (
    <div
      aria-hidden
      className="home-rise relative mx-auto w-full max-w-[21rem] py-6 lg:max-w-[30rem]"
    >
      <div className="absolute inset-x-0 top-16 mx-auto h-80 w-80 rounded-full bg-[#1D9E75]/50 blur-3xl" />
      <BankCard className="home-float absolute -right-2 top-16 hidden w-72 rotate-12 lg:flex" />

      <div className="relative mx-auto w-[18.5rem] rounded-[2.75rem] border-[10px] border-slate-950 bg-white shadow-2xl lg:ml-2">
        <div className="rounded-t-[2rem] bg-gradient-to-br from-[#1D9E75] to-[#0c6b57] px-5 pb-14 pt-5 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-white/80">Good morning</p>
              <p className="font-semibold">Micheal Davis</p>
            </div>
            <span className="grid h-9 w-9 place-items-center rounded-full bg-white/20">
              <Bell className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-6 text-xs text-white/80">Available balance</p>
          <p className="text-3xl font-bold tabular-nums tracking-tight">
            $2,495.50
          </p>
        </div>

        <div className="mx-4 -mt-8 grid grid-cols-3 rounded-2xl bg-white p-3 text-center text-xs font-medium text-slate-700 shadow-lg">
          {ACTIONS.map(({ icon: Icon, label }) => (
            <span key={label} className="flex flex-col items-center gap-1.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#0F2D5E] text-white">
                <Icon className="h-4 w-4" />
              </span>
              {label}
            </span>
          ))}
        </div>

        <div className="space-y-4 px-5 pb-8 pt-5">
          <p className="text-sm font-semibold text-slate-900">
            Recent activity
          </p>
          {RECENT_ACTIVITY.map(({ name, type, amount, credit }) => {
            const Icon = credit ? ArrowDownLeft : ArrowUpRight;
            return (
              <div key={name} className="flex items-center gap-3">
                <span
                  className={cn(
                    "grid h-9 w-9 shrink-0 place-items-center rounded-full",
                    credit
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-orange-100 text-orange-700",
                  )}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {name}
                  </p>
                  <p className="text-xs text-slate-500">{type}</p>
                </div>
                <p
                  className={cn(
                    "text-sm font-semibold tabular-nums",
                    credit ? "text-emerald-700" : "text-slate-900",
                  )}
                >
                  {amount}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="home-float absolute -bottom-1 right-0 flex items-center gap-3 rounded-2xl bg-white p-3 pr-5 text-slate-900 shadow-2xl [animation-delay:-3s] lg:bottom-16">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-100 text-emerald-700">
          <ArrowDownLeft className="h-5 w-5" />
        </span>
        <div>
          <p className="text-xs text-slate-500">From Jane Doe</p>
          <p className="font-bold tabular-nums">+$100.00</p>
        </div>
      </div>
    </div>
  );
}

export function CardStepsSection() {
  return (
    <section
      id="about"
      className="overflow-hidden bg-gray-50 py-20 dark:bg-gray-900"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div aria-hidden className="relative mx-auto h-72 w-full max-w-md">
          <BankCard className="home-float absolute left-0 top-0 w-72 -rotate-6 [animation-delay:-3s] sm:w-80" />
          <BankCard className="home-float absolute bottom-0 right-0 w-72 rotate-3 from-[#1D9E75] via-[#13806a] to-[#0F2D5E] sm:w-80" />
        </div>
        <div>
          <Badge className="bg-[#0F2D5E]/10 text-[#0F2D5E] dark:text-white dark:bg-white/10 mb-4">
            How It Works
          </Badge>
          <h2 className="text-balance text-4xl font-bold tracking-tight text-[#0F2D5E] dark:text-white sm:text-5xl">
            Start Banking in 3 Simple Steps
          </h2>
          <ol className="mt-10 space-y-8">
            {STEPS.map(({ num, title, desc }) => (
              <li key={title} className="flex gap-5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#1D9E75] text-lg font-bold text-white">
                  {num}
                </span>
                <div>
                  <h3 className="text-xl font-semibold">{title}</h3>
                  <p className="mt-1 text-slate-600 dark:text-gray-300">
                    {desc}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
