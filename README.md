# FundTracker — Personal Finance Dashboard

A production-ready fund tracking application built with **Next.js 15**, **MongoDB**, **Clerk Authentication**, and **Tailwind CSS**.

---

## ✨ Features

- **Dashboard** — Summary cards, income vs expense chart, platform pie chart, fund trend line chart, recent transactions
- **Transactions** — Full CRUD (create, read, update, delete) with search, filtering, sorting, and pagination
- **Reports** — Date range reports (this week, this month, last month, this year, custom), platform breakdown, export to CSV/Excel
- **Settings** — Clerk-powered profile management
- **Authentication** — Sign up, sign in, user profile, route protection via Clerk
- **Dark Mode** — Toggle between light and dark theme, persisted to localStorage
- **Responsive** — Works on mobile (320px+), tablet, and desktop
- **Platforms** — Cash, bKash, DBBL, AIBL, Nagad, Rocket

---

## 🛠 Tech Stack

| Tech | Version | Purpose |
|------|---------|---------|
| Next.js | 15.x | Framework (App Router) |
| React | 19.x | UI library |
| MongoDB + Mongoose | 8.x | Database + ORM |
| Clerk | 6.x | Authentication |
| Tailwind CSS | 3.x | Styling |
| Recharts | 2.x | Charts |
| React Hook Form | 7.x | Forms |
| Zod | 3.x | Validation |
| Lucide React | Latest | Icons |
| SheetJS (xlsx) | 0.18 | Excel export |

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18.17+ 
- npm or yarn
- MongoDB Atlas account (free tier works)
- Clerk account (free tier works)

---

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd fund-tracker
npm install
```

---

### 2. Set Up Clerk Authentication

1. Go to [https://dashboard.clerk.com](https://dashboard.clerk.com)
2. Create a new application
3. Choose your sign-in methods (Email, Google, etc.)
4. From the API Keys page, copy:
   - **Publishable key** → `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
   - **Secret key** → `CLERK_SECRET_KEY`

---

### 3. Set Up MongoDB

1. Go to [https://cloud.mongodb.com](https://cloud.mongodb.com)
2. Create a free cluster (M0 Sandbox)
3. Create a database user with read/write access
4. Whitelist your IP (or use `0.0.0.0/0` for development)
5. Get your connection string → `MONGODB_URI`

---

### 4. Configure Environment Variables

Copy the example file and fill in your values:

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```env
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_key_here
CLERK_SECRET_KEY=sk_test_your_key_here
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard

# MongoDB
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/fund-tracker?retryWrites=true&w=majority
```

---

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you'll be redirected to sign in.

---

## 📁 Project Structure

```
src/
├── app/
│   ├── (auth)/                    # Auth pages (sign-in, sign-up)
│   ├── (dashboard)/               # Protected dashboard pages
│   │   ├── layout.js              # Sidebar + Navbar layout
│   │   ├── dashboard/page.js      # Main dashboard
│   │   ├── transactions/page.js   # Transaction listing
│   │   ├── reports/page.js        # Financial reports
│   │   └── settings/page.js       # User settings
│   ├── api/transactions/          # REST API routes
│   ├── globals.css                # Global styles + Tailwind
│   ├── layout.js                  # Root layout with ClerkProvider
│   └── page.js                    # Landing page
├── components/
│   ├── dashboard/                 # Dashboard-specific components
│   ├── layout/                    # Sidebar, Navbar
│   ├── reports/                   # Report components
│   ├── transactions/              # Transaction CRUD components
│   └── ui/                        # Reusable UI primitives
├── actions/
│   └── transactions.js            # Server Actions (CRUD + aggregations)
├── constants/
│   └── index.js                   # Platforms, nav items, chart colors
├── hooks/
│   └── useTheme.js                # Dark/light mode hook
├── lib/
│   ├── mongodb.js                 # DB connection with pooling
│   └── utils.js                   # cn() utility
├── models/
│   └── Transaction.js             # Mongoose schema + indexes
└── utils/
    ├── formatters.js              # Currency, date formatting
    └── validations.js             # Zod schemas
```

---

## 🔐 Security Features

- **Clerk Middleware** — All `/dashboard`, `/transactions`, `/reports`, `/settings`, and `/api/transactions` routes are protected
- **Ownership verification** — Every server action checks that the transaction belongs to the requesting user's `clerkId`
- **Input validation** — Zod schemas validate all form inputs before database writes
- **No data leakage** — MongoDB queries always filter by `clerkId`, preventing cross-user data access

---

## 📊 Adding New Platforms

Edit `src/constants/index.js`:

```js
export const PLATFORMS = [
  { value: "Cash", label: "Cash", icon: "💵" },
  { value: "bKash", label: "bKash", icon: "📱" },
  { value: "DBBL", label: "DBBL (Dutch-Bangla)", icon: "🏦" },
  { value: "AIBL", label: "AIBL (Al-Arafah Islami)", icon: "🏦" },
  // Add new platform here ↓
  { value: "Islami Bank", label: "Islami Bank", icon: "🏦" },
];
```

That's it — the new platform appears everywhere automatically.

---

## ☁️ Deployment on Vercel

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/yourusername/fund-tracker.git
git push -u origin main
```

### 2. Deploy on Vercel

1. Go to [https://vercel.com](https://vercel.com) → New Project
2. Import your GitHub repository
3. Vercel auto-detects Next.js — no build config needed
4. Add **Environment Variables** in Vercel dashboard:

| Variable | Value |
|----------|-------|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Your Clerk publishable key |
| `CLERK_SECRET_KEY` | Your Clerk secret key |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | `/sign-in` |
| `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | `/sign-up` |
| `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL` | `/dashboard` |
| `NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL` | `/dashboard` |
| `MONGODB_URI` | Your MongoDB Atlas connection string |
| `NEXT_PUBLIC_APP_URL` | `https://your-app.vercel.app` |

5. Click **Deploy** — done!

### 3. Update Clerk Redirect URLs

In Clerk Dashboard → your app → **Paths**:
- Sign-in URL: `https://your-app.vercel.app/sign-in`
- Sign-up URL: `https://your-app.vercel.app/sign-up`
- After sign-in: `https://your-app.vercel.app/dashboard`
- After sign-up: `https://your-app.vercel.app/dashboard`

---

## 🧰 Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

---

## 📈 Performance Optimizations

- **Server Components** — Dashboard, transactions, and reports pages are server-rendered
- **Server Actions** — Form submissions use Next.js server actions (no separate API calls)
- **MongoDB Indexes** — Compound indexes on `(clerkId, transactionDate)`, `(clerkId, type)`, `(clerkId, platform)` for fast queries
- **Connection Pooling** — Single MongoDB connection reused across requests
- **`revalidatePath`** — After mutations, only affected routes are revalidated

---

## 🤝 License

MIT — free to use for personal and commercial projects.
