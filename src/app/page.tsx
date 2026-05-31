import Link from "next/link";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import {
  Shield,
  Zap,
  Globe,
  Bell,
  Lock,
  TrendingUp,
  ArrowRight,
  CheckCircle,
  Star,
  Users,
  DollarSign,
  Activity,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const features = [
  {
    icon: Shield,
    title: "Advanced Security",
    desc: "Bank-grade encryption and multi-layer authentication protect your funds.",
  },
  {
    icon: Zap,
    title: "Instant Transfers",
    desc: "Send money globally in seconds with real-time processing.",
  },
  {
    icon: Globe,
    title: "Global Reach",
    desc: "Transfer to 190+ countries with competitive exchange rates.",
  },
  {
    icon: Bell,
    title: "Smart Notifications",
    desc: "Stay informed with real-time transaction alerts and updates.",
  },
  {
    icon: Lock,
    title: "PIN Protection",
    desc: "Every transaction secured with your personal 4-digit PIN and OTP.",
  },
  {
    icon: TrendingUp,
    title: "Financial Insights",
    desc: "Track your spending and manage your money with clarity.",
  },
];

const steps = [
  {
    num: "01",
    title: "Create Account",
    desc: "Sign up in minutes with your email. Instant account number assigned.",
  },
  {
    num: "02",
    title: "Verify Identity",
    desc: "Confirm your email and set your secure transaction PIN.",
  },
  {
    num: "03",
    title: "Start Banking",
    desc: "Transfer funds, manage beneficiaries, and track transactions in real-time.",
  },
];

const testimonials = [
  {
    name: "Sarah Mitchell",
    role: "Business Owner",
    text: "VaelenCore transformed how I handle international payments. Fast, reliable, and the security is top-notch.",
    rating: 5,
  },
  {
    name: "Kwame Asante",
    role: "Freelancer",
    text: "Receiving payments from clients worldwide has never been easier. The transaction history is incredibly detailed.",
    rating: 5,
  },
  {
    name: "Priya Sharma",
    role: "Graduate Student",
    text: "The interface is so clean and the OTP verification makes me feel completely safe with every transfer.",
    rating: 5,
  },
  {
    name: "Carlos Rodriguez",
    role: "Software Engineer",
    text: "VaelenCore offers the smoothest banking experience I've used. The mobile responsiveness is excellent.",
    rating: 5,
  },
];

const stats = [
  { label: "Customers Served", value: "2M+", icon: Users },
  { label: "Transactions Processed", value: "$50B+", icon: DollarSign },
  { label: "Countries Supported", value: "190+", icon: Globe },
  { label: "System Uptime", value: "99.9%", icon: Activity },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-white/95 dark:bg-gray-950/95 backdrop-blur border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#0F2D5E] flex items-center justify-center">
              <span className="text-white font-bold text-sm">V</span>
            </div>
            <span className="font-bold text-[#0F2D5E] dark:text-white text-xl">
              VaelenCore
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8">
            {["Home", "About", "Services", "Contact"].map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase()}`}
                className="text-sm text-gray-600 dark:text-gray-400 hover:text-[#0F2D5E] dark:hover:text-white transition-colors"
              >
                {item}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="hidden sm:flex"
            >
              <Link href="/login">Login</Link>
            </Button>
            <Button
              asChild
              size="sm"
              className="bg-[#0F2D5E] hover:bg-[#0a1f42]"
            >
              <Link href="/register">Get Started</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section
        id="home"
        className="relative overflow-hidden bg-gradient-to-br from-[#0F2D5E] via-[#1a4a8a] to-[#0F2D5E] text-white py-20 lg:py-32"
      >
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 rounded-full bg-[#1D9E75]/20 blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full bg-white/5 blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <Badge className="bg-[#1D9E75]/20 text-[#1D9E75] border-[#1D9E75]/30 mb-6">
              Trusted by 2M+ customers worldwide
            </Badge>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              Banking That <span className="text-[#1D9E75]">Works For You</span>
            </h1>
            <p className="text-lg sm:text-xl text-white/80 mb-8 max-w-2xl">
              Experience the future of digital banking — secure, fast, and
              available 24/7. Send money globally, track every transaction, and
              manage your finances with confidence.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                asChild
                size="lg"
                className="bg-[#1D9E75] hover:bg-[#178a63] text-white"
              >
                <Link href="/register">
                  Open Free Account <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-white/30 text-white hover:bg-white/10 bg-transparent"
              >
                <Link href="#services">Learn More</Link>
              </Button>
            </div>

            <div className="flex flex-wrap gap-6 mt-12">
              {["256-bit Encryption", "Zero Hidden Fees", "24/7 Support"].map(
                (item) => (
                  <div
                    key={item}
                    className="flex items-center gap-2 text-sm text-white/70"
                  >
                    <CheckCircle className="h-4 w-4 text-[#1D9E75]" />
                    {item}
                  </div>
                ),
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map(({ label, value, icon: Icon }) => (
              <div key={label} className="text-center">
                <div className="w-12 h-12 rounded-full bg-[#0F2D5E]/10 dark:bg-[#0F2D5E]/30 flex items-center justify-center mx-auto mb-3">
                  <Icon className="h-6 w-6 text-[#0F2D5E] dark:text-[#1D9E75]" />
                </div>
                <p className="text-3xl font-bold text-[#0F2D5E] dark:text-white">
                  {value}
                </p>
                <p className="text-sm text-gray-500 mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="services" className="py-20 bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge className="bg-[#1D9E75]/10 text-[#1D9E75] border-[#1D9E75]/20 mb-4">
              Our Services
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#0F2D5E] dark:text-white mb-4">
              Everything You Need to Bank Smarter
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto">
              VaelenCore provides a complete banking suite designed for the
              modern world.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, desc }) => (
              <Card
                key={title}
                className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
              >
                <CardContent className="p-6">
                  <div className="w-12 h-12 rounded-xl bg-[#0F2D5E]/10 dark:bg-[#0F2D5E]/30 flex items-center justify-center mb-4 group-hover:bg-[#1D9E75]/10 transition-colors">
                    <Icon className="h-6 w-6 text-[#0F2D5E] dark:text-[#1D9E75] group-hover:text-[#1D9E75] transition-colors" />
                  </div>
                  <h3 className="font-semibold text-[#0F2D5E] dark:text-white mb-2">
                    {title}
                  </h3>
                  <p className="text-sm text-gray-500">{desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="about" className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge className="bg-[#0F2D5E]/10 text-[#0F2D5E] dark:text-white dark:bg-white/10 mb-4">
              How It Works
            </Badge>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#0F2D5E] dark:text-white mb-4">
              Start Banking in 3 Simple Steps
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map(({ num, title, desc }) => (
              <div key={num} className="text-center">
                <div className="w-16 h-16 rounded-full bg-[#0F2D5E] text-white flex items-center justify-center mx-auto mb-6 text-xl font-bold shadow-lg">
                  {num}
                </div>
                <h3 className="font-semibold text-[#0F2D5E] dark:text-white text-lg mb-3">
                  {title}
                </h3>
                <p className="text-gray-500 text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Security Section */}
      <section className="py-20 bg-[#0F2D5E] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <Badge className="bg-[#1D9E75]/20 text-[#1D9E75] border-[#1D9E75]/30 mb-6">
                Security First
              </Badge>
              <h2 className="text-3xl sm:text-4xl font-bold mb-6">
                Your Security is Our{" "}
                <span className="text-[#1D9E75]">Top Priority</span>
              </h2>
              <p className="text-white/80 mb-8">
                We employ multiple layers of security to ensure your funds and
                personal data are always protected.
              </p>
              <div className="space-y-4">
                {[
                  "256-bit AES encryption for all data",
                  "Two-factor OTP verification for transfers",
                  "4-digit PIN for every transaction",
                  "Automatic session timeout after inactivity",
                  "Transaction limit controls",
                  "Real-time fraud monitoring",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <CheckCircle className="h-5 w-5 text-[#1D9E75] flex-shrink-0" />
                    <span className="text-white/90 text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: Shield, label: "Military-grade Encryption" },
                { icon: Lock, label: "PIN Protected" },
                { icon: CheckCircle, label: "OTP Verification" },
                { icon: Activity, label: "Live Monitoring" },
              ].map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="bg-white/10 rounded-xl p-6 text-center"
                >
                  <Icon className="h-8 w-8 text-[#1D9E75] mx-auto mb-3" />
                  <p className="text-sm font-medium">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-[#0F2D5E] dark:text-white mb-4">
              Trusted by Customers Worldwide
            </h2>
            <p className="text-gray-500">See what our customers have to say</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {testimonials.map(({ name, role, text, rating }) => (
              <Card key={name} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex gap-1 mb-4">
                    {Array.from({ length: rating }).map((_, i) => (
                      <Star
                        key={i}
                        className="h-4 w-4 fill-amber-400 text-amber-400"
                      />
                    ))}
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 italic">
                    &ldquo;{text}&rdquo;
                  </p>
                  <div>
                    <p className="font-semibold text-sm text-[#0F2D5E] dark:text-white">
                      {name}
                    </p>
                    <p className="text-xs text-gray-500">{role}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-[#0F2D5E] dark:text-white mb-6">
            Ready to Start Banking Smarter?
          </h2>
          <p className="text-gray-500 mb-8">
            Join over 2 million customers who trust VaelenCore for their
            financial needs.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              asChild
              size="lg"
              className="bg-[#0F2D5E] hover:bg-[#0a1f42]"
            >
              <Link href="/register">
                Open Free Account <ChevronRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/login">Sign In to Your Account</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-[#0F2D5E] text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
                  <span className="font-bold text-sm">V</span>
                </div>
                <span className="font-bold text-lg">VaelenCore</span>
              </div>
              <p className="text-white/60 text-sm">
                The modern digital banking platform for everyone.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-white/60">
                {["About Us", "Careers", "Press", "Contact"].map((item) => (
                  <li key={item}>
                    <a href="#" className="hover:text-white transition-colors">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-white/60">
                {[
                  "Privacy Policy",
                  "Terms of Service",
                  "Security",
                  "Cookies",
                ].map((item) => (
                  <li key={item}>
                    <a href="#" className="hover:text-white transition-colors">
                      {item}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-sm text-white/60">
                <li>
                  <a
                    href="mailto:support@vaelencore.com"
                    className="hover:text-white transition-colors"
                  >
                    support@vaelencore.com
                  </a>
                </li>
                <li className="text-white/60">Mon–Fri, 9am–6pm</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-white/50">
            <p>© 2026 VaelenCore. All rights reserved.</p>
            {/* <p className="text-center">This is an academic final year project simulating a banking interface. Not a real financial service.</p> */}
            <p className="text-center">
              Designed to provide an intuitive and seamless financial management
              experience.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
