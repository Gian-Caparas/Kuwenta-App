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

## Project Overview

**Kuwenta** replaces paper notebooks (*listahan*) for sari-sari store owners with a fast, mobile-first web application. Store owners can track customer credit (*utang*) and payments (*bayad*), view real-time computed balances, catch overdue accounts early, and send polite SMS reminders—all backed up securely in the cloud.

---

## Features

- **Landing Page & Auth** — Bilingual homepage with live app preview, email/password authentication, password recovery, and Google OAuth.
- **Customer & Ledger Management** — Add and edit customers (*suki*), record debts (*utang*) and payments (*bayad*) with a custom mobile keypad, and view full transaction history.
- **Real-Time Computed Balances** — Balances are calculated directly from transactions (`sum(debts) - sum(payments)`), keeping totals accurate and in sync.
- **Overdue Detection & Notifications** — Automatically flags accounts past due and surfaces store activity in an interactive notification panel.
- **6-Month Reports** — Monthly breakdown of debts vs. payments alongside a ranked list of longest-outstanding balances.
- **One-Tap SMS Reminders** — Drafts polite Filipino or English reminder messages and opens the device's messaging app pre-filled.
- **Bilingual (Filipino / English)** — Instant language switching across the entire app.
- **Light & Dark Mode** — Warm emerald, amber, and cream theme with persistent dark mode support.
- **Cloud Backup & Row Level Security** — Store data is stored in Supabase Postgres with RLS so each store owner only accesses their own records.

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19, JavaScript (ES Modules), Plain CSS |
| **Routing** | React Router v7 |
| **Build Tool** | Vite 8 |
| **Backend & Auth** | Supabase (PostgreSQL, Row Level Security, Auth & OAuth) |
| **Linting** | ESLint 9 |
| **Deployment** | Vercel |

---

## License

This project is licensed under the [MIT License](LICENSE).
