import { currentUser } from "@clerk/nextjs/server";
import { UserProfile } from "@clerk/nextjs";
import { Shield, Database, Palette } from "lucide-react";
import McpConnectionCard from "@/components/settings/McpConnectionCard";
import { getMcpResourceUrl } from "@/lib/mcp";

export const metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const user = await currentUser();

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Settings</h2>
        <p className="text-sm text-slate-500 mt-0.5">Manage your account and preferences</p>
      </div>

      {/* User banner */}
      <div className="card p-4 flex items-center gap-4">
        {user?.imageUrl && (
          <img src={user.imageUrl} alt={user.fullName || "User"} className="w-12 h-12 rounded-xl object-cover border border-slate-200" />
        )}
        <div>
          <p className="font-semibold text-slate-900">{user?.fullName || "Welcome"}</p>
          <p className="text-sm text-slate-500">{user?.emailAddresses?.[0]?.emailAddress}</p>
        </div>
        <div className="ml-auto">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Active
          </span>
        </div>
      </div>

      {/* Info cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          {
            icon: Shield,
            title: "Secure Authentication",
            desc: "Powered by Clerk with MFA support, social login, and enterprise-grade security.",
            color: "bg-teal-50 text-teal-600",
          },
          {
            icon: Database,
            title: "Data Isolation",
            desc: "Your transactions are private. No other user can ever access your data.",
            color: "bg-violet-50 text-violet-600",
          },
          {
            icon: Palette,
            title: "Clean Interface",
            desc: "A professional light theme designed for clarity and ease of use every day.",
            color: "bg-amber-50 text-amber-600",
          },
        ].map((item) => (
          <div key={item.title} className="card p-4">
            <div className={`w-9 h-9 rounded-xl ${item.color} flex items-center justify-center mb-3`}>
              <item.icon className="w-4 h-4" />
            </div>
            <p className="font-semibold text-slate-900 text-sm mb-1">{item.title}</p>
            <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>

      {/* MCP Server Connection */}
      <McpConnectionCard fallbackUrl={getMcpResourceUrl()} />

      {/* Clerk UserProfile */}
      <div className="card p-0 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="font-semibold text-slate-900">Account Settings</h3>
          <p className="text-sm text-slate-500 mt-0.5">Update your profile, password, and connected accounts</p>
        </div>
        <div className="p-4">
          <UserProfile
            appearance={{
              elements: {
                rootBox: "w-full",
                card: "shadow-none border-0 bg-transparent p-0",
                navbar: "hidden",
                pageScrollBox: "p-0",
                profileSection: "bg-transparent",
                formFieldInput: "border-slate-200 text-slate-900 focus:border-teal-500",
                formButtonPrimary: "bg-teal-500 hover:bg-teal-600 text-white",
                badge: "text-slate-500",
              },
            }}
          />
        </div>
      </div>
    </div>
  );
}
