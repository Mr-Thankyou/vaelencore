# VaelenCore — Digital Banking Platform

> **⚠️ ACADEMIC DISCLAIMER**: This is an academic final year project simulating a banking interface. It is **not** a real financial service. No real money or financial transactions are processed.

## Overview

VaelenCore is a production-grade banking web application built as a final year academic project. It simulates a real bank app with features including user authentication, fund transfers, transaction history, admin management, and more.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + shadcn/ui
- **Database**: MongoDB Atlas (via Prisma ORM)
- **Authentication**: NextAuth.js v5 (JWT sessions)
- **Email**: Resend
- **PDF/Image**: jsPDF + html2canvas
- **Validation**: Zod + React Hook Form

## Features

### User Features
- Email verification on signup
- Secure login with 8-minute session timeout
- Inactivity logout with 1-minute warning
- Fund transfers with OTP + PIN verification
- Saved beneficiaries (skip OTP for trusted recipients)
- Transaction history with receipt download (PDF/Image)
- Profile management with picture upload
- Password & PIN change

### Admin Features
- User management with full edit capabilities
- Generate realistic transaction history for users
- Manage acceptable accounts and banks
- Set per-user and global transaction limits
- Suspend/restrict user accounts

### Security
- bcrypt password & PIN hashing (12 rounds)
- OTP tokens expire after 10 minutes
- Transaction PIN required for all transfers
- Session expires after 8 minutes of inactivity
- Transaction limit violation auto-restriction

## Quick Start

### 1. Prerequisites
- Node.js 18+
- MongoDB Atlas account
- Resend account (for emails)

### 2. Clone & Install
```bash
cd vaelencore
npm install
```

### 3. Environment Variables
Copy `.env.local` and fill in your values:
```env
DATABASE_URL="mongodb+srv://username:password@cluster.mongodb.net/vaelencore"
NEXTAUTH_SECRET="your-random-secret-here"
NEXTAUTH_URL="http://localhost:3000"
RESEND_API_KEY="re_..."
EMAIL_FROM="noreply@yourdomain.com"
```

### 4. Database Setup
```bash
# Push schema to MongoDB
npx prisma db push

# Seed initial data (banks, accounts, admin user)
npm run db:seed
```

**Default admin credentials** (after seeding):
- Email: `admin@vaelencore.com`
- Password: `Admin@123456`

### 5. Run Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Project Structure
```
src/
  app/
    (public)/          — Landing page
    (auth)/            — Login, Register, Verify, Reset Password
    (dashboard)/       — User banking dashboard
    (admin)/           — Admin management panel
    api/               — API routes
  components/
    layout/            — Navbar, Sidebar
    auth/              — Profile client
    transactions/      — Transaction table, receipt download
    transfer/          — Transfer form, beneficiaries
    admin/             — Admin user/settings management
    shared/            — Theme toggle, loading states
    ui/                — shadcn/ui components
  lib/                 — Prisma, auth, email, utils
  actions/             — Server actions
  validations/         — Zod schemas
  hooks/               — useInactivity, useSession
  types/               — TypeScript type definitions
```

## License

Academic use only. Not for commercial or financial use.

---

*VaelenCore — Final Year Project | © 2026*
