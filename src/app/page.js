import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { TrendingUp, Shield, BarChart3, Smartphone, ArrowRight, CheckCircle } from "lucide-react";

export default async function HomePage() {
  const { userId } = await auth();
  if (userId) redirect("/dashboard");

  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="px-6 py-4 flex items-center justify-between max-w-7xl mx-auto border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center shadow-sm shadow-teal-500/30">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <span className="text-slate-900 font-bold text-xl">FundTracker</span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/sign-in"
            className="text-slate-600 hover:text-slate-900 text-sm font-medium transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/sign-up"
            className="bg-teal-500 hover:bg-teal-600 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors shadow-sm shadow-teal-500/20"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <main className="max-w-7xl mx-auto px-6">
        {/* Hero section */}
        <div className="pt-20 pb-16 text-center">
          <div className="inline-flex items-center gap-2 bg-teal-50 border border-teal-200 rounded-full px-4 py-1.5 mb-8">
            <span className="w-2 h-2 bg-teal-500 rounded-full animate-pulse" />
            <span className="text-teal-700 text-sm font-medium">Personal Finance for Bangladesh</span>
          </div>

          <h1 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6 leading-tight tracking-tight">
            Track every taka,{" "}
            <span className="text-teal-500">everywhere</span>
          </h1>

          <p className="text-slate-500 text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
            Monitor your cash flow across Cash, bKash, DBBL, AIBL and more.
            Beautiful charts, instant insights, complete control.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center mb-16">
            <Link
              href="/sign-up"
              className="inline-flex items-center justify-center gap-2 bg-teal-500 hover:bg-teal-600 text-white font-semibold px-8 py-3.5 rounded-xl transition-all duration-200 shadow-md shadow-teal-500/20 text-base"
            >
              Start for Free
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/sign-in"
              className="inline-flex items-center justify-center gap-2 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold px-8 py-3.5 rounded-xl transition-all duration-200 text-base"
            >
              Sign In
            </Link>
          </div>

          {/* Trust badges */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-slate-400 text-sm">
            {["Free to use", "No credit card required", "Bank-level security", "Mobile responsive"].map((item) => (
              <span key={item} className="flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-teal-500" />
                {item}
              </span>
            ))}
          </div>
        </div>

        {/* Features section */}
        <div className="pb-24">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Everything you need</h2>
            <p className="text-slate-500">Powerful tools to manage your finances with confidence</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: BarChart3,
                title: "Visual Analytics",
                desc: "Beautiful charts showing income vs expense trends, platform distribution, and fund flow over time.",
                color: "bg-teal-50 text-teal-600",
              },
              {
                icon: Smartphone,
                title: "All Platforms",
                desc: "Track transactions across Cash, bKash, DBBL, AIBL, Nagad, Rocket — all in one place.",
                color: "bg-violet-50 text-violet-600",
              },
              {
                icon: Shield,
                title: "Secure & Private",
                desc: "Your financial data is encrypted and protected. Only you can ever see your transactions.",
                color: "bg-emerald-50 text-emerald-600",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="bg-white border border-slate-200 rounded-2xl p-6 hover:border-teal-200 hover:shadow-lg hover:shadow-teal-500/5 transition-all duration-300"
              >
                <div className={`w-11 h-11 rounded-xl ${feature.color} flex items-center justify-center mb-4`}>
                  <feature.icon className="w-5 h-5" />
                </div>
                <h3 className="text-slate-900 font-semibold text-lg mb-2">{feature.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-100 py-6">
        <p className="text-center text-slate-400 text-sm">
          © {new Date().getFullYear()} FundTracker. Built for Bangladesh.
        </p>
      </footer>
    </div>
  );
}
