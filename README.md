<div align="center">

# Kuwenta

**Ang digital na listahan ng utang para sa tindahan mo.**  
A modern, bilingual digital *utang* (credit) ledger built for Filipino sari-sari stores.

[![React](https://img.shields.io/badge/React-19-1d5a43?logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-2a7455?logo=vite&logoColor=white)](https://vite.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-Auth%20%2B%20Postgres-3ecf8e?logo=supabase&logoColor=white)](https://supabase.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-e3a02f.svg)](LICENSE)

</div>

---

## Overview

**Kuwenta** replaces paper notebooks (*listahan*) for sari-sari store owners with a fast, mobile-first web application. Store owners can track customer credit (*utang*) and payments (*bayad*), view real-time computed balances, catch overdue accounts early, and send polite SMS reminders—all backed up securely in the cloud.

### Key Features

- **Public Landing Page** — Bilingual marketing homepage (`/`) with live app preview, language & theme toggles, and direct Sign In / Sign Up entry points.
- **Customer & Ledger Management** — Add and edit customers (*suki*), log debts (*utang*) and payments (*bayad*) with a custom mobile keypad, and view full per-customer transaction history.
- **Real-Time Computed Balances** — Balances are derived directly from transaction records (`sum(debts) - sum(payments)`), preventing sync bugs or stale totals.
- **Overdue Detection & Notifications** — Automatically flags accounts unpaid past `OVERDUE_DAYS` (default: 14 days) and surfaces activity in an interactive notification panel with read/archive controls.
- **6-Month Reports** — Visual monthly breakdown of debts vs. payments alongside a ranked list of longest-outstanding balances.
- **One-Tap SMS Reminders** — Generates polite Filipino or English reminder messages and opens the device's messaging app with pre-filled text.
- **Bilingual (Filipino / English)** — Instant language switching across the landing page, auth flows, and app dashboard.
- **Light & Dark Mode** — Custom warm emerald, amber, and cream palette with persistent dark mode support.
- **Secure Cloud Auth & RLS** — Email/password authentication, password reset recovery, and optional Google OAuth powered by Supabase with Postgres Row Level Security (RLS).
- **Network Awareness** — Detects offline state and displays a non-intrusive connectivity banner.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, JavaScript (ES Modules), Plain CSS (CSS Custom Properties) |
| **Routing** | React Router v7 |
| **Build Tool** | Vite 8 |
| **Backend & Auth** | Supabase (PostgreSQL, Row Level Security, Auth & OAuth) |
| **Linting** | ESLint 9 (`@eslint/js`, `eslint-plugin-react`, `eslint-plugin-react-hooks`) |
| **Deployment** | Vercel (`vercel.json` SPA rewrites configured) |

---

## Getting Started

### Prerequisites

- **Node.js** `18+` (required by Vite 8 and React 19)
- **npm** `9+`
- A free [Supabase](https://supabase.com) account

### 1. Clone & Install

```bash
git clone https://github.com/Gian-Caparas/Kuwenta-App.git
cd Kuwenta-App
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the project root:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
VITE_APP_URL=http://localhost:5173
```

> **Security note:** Always use the public `anon` / publishable key in client code. Never expose your Supabase `service_role` key.

### 3. Set Up Supabase

1. Create a new project in [Supabase](https://supabase.com).
2. Open **SQL Editor → New query**, paste the contents of [`supabase/schema.sql`](supabase/schema.sql), and run it. This creates the `customers` and `transactions` tables along with Row Level Security policies so each store owner only accesses their own data.
3. Navigate to **Authentication → URL Configuration**:
   - **Site URL:** `http://localhost:5173`
   - **Redirect URLs:** Add `http://localhost:5173/**` (and your production URL when deployed)
4. Navigate to **Authentication → Providers → Email**:
   - Keep sign-ups enabled.
   - *(Optional for local dev)* Disable **Confirm email** to sign in immediately without hitting Supabase's default email rate limits. Re-enable it with a custom SMTP provider before production launch.
5. *(Optional)* Enable **Google** under **Authentication → Providers → Google** to activate Google OAuth sign-in.

### 4. Run Locally

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server with HMR |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across `src/` |

---

## Application Routes

| Route | Access | Description |
|---|---|---|
| `/` | Public | Kuwenta landing page |
| `/login` | Public | Sign in screen |
| `/signup` | Public | Sign up screen |
| `/forgot-password` | Public | Request password reset email |
| `/reset-password` | Public | Complete password recovery |
| `/welcome` | Protected | First-time onboarding slides |
| `/dashboard` | Protected | Store balance overview & top debtors |
| `/debt/select` | Protected | Select a customer to log new debt |
| `/customers` | Protected | Searchable & filterable customer list |
| `/customers/new` | Protected | Add a new customer |
| `/customers/:id` | Protected | Customer ledger detail & transaction timeline |
| `/customers/:id/edit` | Protected | Edit customer details |
| `/customers/:id/debt` | Protected | Record a new debt (*utang*) |
| `/customers/:id/payment` | Protected | Record a payment (*bayad*) |
| `/customers/:id/reminder` | Protected | Preview and send an SMS reminder |
| `/reports` | Protected | 6-month summary & longest-unpaid list |
| `/settings` | Protected | Store profile, password, language, theme & logout |

---

## Project Structure

```text
├── public/
│   └── favicon.svg                # Kuwenta SVG brand icon
├── supabase/
│   └── schema.sql                 # Database schema & RLS policies
├── src/
│   ├── App.jsx                    # Application router & auth recovery handling
│   ├── main.jsx                   # React root & context providers
│   ├── config.js                  # App constants (e.g. OVERDUE_DAYS)
│   ├── styles.css                 # Global design system & responsive styles
│   ├── auth/                      # AuthContext, ProtectedRoute, onboarding state
│   ├── components/
│   │   ├── auth/                  # LoginForm, SignupForm, ForgotForm, AuthIntro
│   │   ├── customers/             # AmountEntry, CustomerRow
│   │   ├── layout/                # AppLayout, BottomNav, CustomerLayout
│   │   └── ui/                    # BrandMark, Button, Header, Icon, Keypad, Skeleton, etc.
│   ├── context/                   # Customers, Language, Notifications, Theme, Toast
│   ├── hooks/                     # useCustomer, useGoBack, useOnlineStatus, useProfile, useTranslation
│   ├── lib/                       # supabase client, routes, ledger math, translations, validation
│   └── pages/                     # Route-level page components (Landing, Home, Customers, etc.)
├── index.html
├── vercel.json                    # SPA rewrite rules for Vercel
└── vite.config.js
```

---

## Deployment (Vercel)

1. Push your repository to GitHub and import it in [Vercel](https://vercel.com).
2. Add the environment variables in **Project Settings → Environment Variables**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_APP_URL` — your exact production URL without a trailing slash (e.g., `https://kuwenta.vercel.app`)
3. Deploy. [`vercel.json`](vercel.json) already configures SPA rewrites so direct links (such as `/customers/123` or `/dashboard`) work on refresh.
4. In Supabase **Authentication → URL Configuration**:
   - Set **Site URL** to your production URL.
   - Add `https://your-production-url/**` to **Redirect URLs** (keep `http://localhost:5173/**` for local development).

---

## Troubleshooting

- **Invalid API key / JWT expired:** Verify `VITE_SUPABASE_ANON_KEY` is the public anon key and restart `npm run dev` after editing `.env`.
- **Email not confirmed on login:** Disable *Confirm email* in Supabase Auth settings for local development, or configure custom SMTP for production.
- **Redirect URL not allowed:** Ensure your exact origin followed by `/**` is listed in Supabase **Authentication → URL Configuration → Redirect URLs**.
- **Row Level Security errors:** Make sure the user is signed in and that inserts associate rows with `auth.uid()`.
- **Expired reset link (`otp_expired`):** Verify your local or production server is running and matches Supabase's URL Configuration, then request a fresh reset email.

---

## Roadmap

- [ ] Offline-first sync queue (save transactions offline and sync when reconnected)
- [ ] PWA manifest & service worker for native home-screen installation
- [ ] Automated unit & E2E test suite (Vitest + Playwright)
- [ ] Transaction editing & deletion with audit trail

---

## Contributing

Contributions are welcome!

1. Fork the repository and create a feature branch (`git checkout -b feat/your-feature`).
2. Follow [Conventional Commits](https://www.conventionalcommits.org/) for commit messages.
3. Run `npm run lint` and `npm run build` before opening a pull request.
4. Keep pull requests focused on a single feature or fix.

---

## License

This project is licensed under the [MIT License](LICENSE).
