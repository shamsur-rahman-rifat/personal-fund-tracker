import { ClerkProvider } from "@clerk/nextjs";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata = {
  title: {
    template: "%s | FundTracker",
    default: "FundTracker: Personal Finance & Multi-Wallet Ledger",
  },
  description:
    "Track your income, expenses, and fund flow across all platforms: Cash, bKash, DBBL, AIBL, Nagad, and custom accounts.",
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body
          className={`${inter.variable} ${plusJakarta.variable} font-sans antialiased bg-slate-50 text-slate-800`}
        >
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
