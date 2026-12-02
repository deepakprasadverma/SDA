# Spark Digital Architecture — Online Internship & Training Platform

A production-ready full-stack web application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **PostgreSQL (Prisma)**, **NextAuth**, **Razorpay / Stripe**, and **pdf-lib + QRCode**.

Headquarters: **Hazaribag, Jharkhand (Near Vinoba Bhave University, Hazaribag)**.

## Tech Stack

- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript
- **Styling:** Tailwind CSS (`Inter` & `Poppins` Google Fonts, blue primary palette)
- **Database & ORM:** PostgreSQL + Prisma (`prisma/schema.prisma`)
- **Authentication:** NextAuth v4 (Credentials with Email or Username, `bcryptjs`, role-based JWT)
- **Payments & Invoicing:** Razorpay, Stripe, + Sandbox Demo fallback, with 18% GST PDF Invoices
- **Certificates:** Auto-generated downloadable PDF certificates with unique ID and embedded verification QR code

## Folder Structure

```text
internship-training-platform/
├── prisma/
│   ├── schema.prisma          # Complete PostgreSQL schema (Users, Courses, LMS, Orders, Certificates, etc.)
│   └── seed.ts                # Seeds 50 courses across 16 categories, 6 instructors, coupons, demo certs & users
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── admin/         # Admin overview & CRUD actions API
│   │   │   ├── auth/          # NextAuth, register, forgot/reset password (rate-limited)
│   │   │   ├── certificates/  # Public QR/ID verification & PDF certificate generator
│   │   │   ├── checkout/      # Razorpay/Stripe/Demo checkout & verification
│   │   │   ├── coupons/       # Coupon validation
│   │   │   ├── courses/       # Catalog search/filter & review APIs
│   │   │   ├── invoices/      # GST Invoice PDF endpoint
│   │   │   ├── leads/         # Free Internship Kit (Email/WhatsApp) & Contact leads
│   │   │   ├── placements/    # Placement Drive, Hackathon, Project Meeting & Career apps
│   │   │   ├── refunds/       # One-Click Refund submission & tracker
│   │   │   └── student/       # Student LMS dashboard & progress/quiz/project APIs
│   │   ├── about/             # About & institutional accreditation placeholders
│   │   ├── admin/             # Admin Control Center
│   │   ├── blog/              # Blog index & article pages
│   │   ├── checkout/          # Cart, coupon, GST billing & payment checkout
│   │   ├── contact/           # Contact form, 3 office locations, map & WhatsApp
│   │   ├── courses/           # Courses catalog & course detail (/courses/[slug])
│   │   ├── dashboard/         # Protected Student LMS Portal
│   │   ├── demo-certificates/ # Sample certificates gallery
│   │   ├── forgot-password/   # Password reset request
│   │   ├── free-internship-kit/ # Lead form + instant kit delivery
│   │   ├── instructors/[slug]/# Instructor public profile page
│   │   ├── internships/       # Internships explorer (~50 tracks across 16 categories)
│   │   ├── login/             # Login page
│   │   ├── placement-material/# Digital placement preparation bundle
│   │   ├── placements/        # Placement Drive, Hackathon, Project Meeting & Careers
│   │   ├── privacy/           # GDPR Privacy Policy
│   │   ├── refer-and-earn/    # Referral program details
│   │   ├── refund/            # One-Click Refund & status tracker
│   │   ├── refund-policy/     # Refund policy
│   │   ├── register/          # Student registration (with college, year, branch, referral code)
│   │   ├── reset-password/    # Password reset completion
│   │   ├── services/          # Company services overview
│   │   ├── terms/             # Terms & conditions
│   │   ├── verify-certificate/# Public certificate ID verifier
│   │   ├── layout.tsx         # Global layout (Header, Footer, WhatsApp button, GDPR cookie banner)
│   │   ├── page.tsx           # 16-section homepage
│   │   ├── robots.ts          # SEO robots.txt
│   │   └── sitemap.ts         # Dynamic XML sitemap
│   ├── components/            # Shared UI components & homepage sections
│   ├── config/brand.ts        # Central brand, office addresses, accreditation placeholders & WhatsApp config
│   ├── lib/                   # Prisma client, NextAuth options, rate limiter, PDF generators, notifications, live metrics
│   └── types/                 # TypeScript module augmentations
├── .env.example               # Environment variables template
├── package.json
└── tailwind.config.ts
```

## Quick Start

1. **Copy environment variables and configure PostgreSQL:**
   ```bash
   cp .env.example .env
   ```
   Update `DATABASE_URL`, `NEXTAUTH_SECRET`, and optionally `RAZORPAY_*`, `STRIPE_*`, and `SMTP_*`.

2. **Install dependencies & generate Prisma client:**
   ```bash
   npm install
   npx prisma generate
   ```

3. **Push schema & seed database (50 courses, 16 categories, 6 instructors, demo accounts):**
   ```bash
   npx prisma db push
   npm run db:seed
   ```

4. **Start development server:**
   ```bash
   npm run dev
   ```

## Demo Accounts (Created by `npm run db:seed`)

- **Admin Panel (`/admin`):** `admin@sparkdigitalarchitecture.com` / `Admin@12345`
- **Student Portal (`/dashboard`):** `student@sparkdigitalarchitecture.com` / `Student@123`
- **Sample Coupons:** `WELCOME20` (20% off), `CAMPUS200` (₹200 off)
- **Sample Certificate ID (`/verify-certificate`):** `CERT-2026-DEMO01`

## Important Compliance Note

Before going live in production, replace the registration, ISO, GSTIN, and approval placeholders in `src/config/brand.ts` and `.env` with your verified corporate identifiers. All homepage counters are read directly from PostgreSQL (`SiteMetric` + live table counts).
