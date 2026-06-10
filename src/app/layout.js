import { ClerkProvider } from "@clerk/nextjs";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata = {
  title: {
    template: "%s | FundTracker",
    default: "FundTracker — Personal Finance Dashboard",
  },
  description:
    "Track your income, expenses, and fund flow across all platforms — Cash, bKash, DBBL, AIBL and more.",
};

export default function RootLayout({ children }) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body
          className={`${inter.variable} font-sans antialiased bg-slate-50 text-slate-800`}
        >
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
