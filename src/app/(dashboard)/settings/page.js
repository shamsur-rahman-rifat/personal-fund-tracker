import { currentUser } from "@clerk/nextjs/server";
import { UserProfile } from "@clerk/nextjs";
import { Shield, Database, Palette } from "lucide-react";
import { getUserPlatforms } from "@/actions/platforms";
import { listApiKeys } from "@/actions/apiKeys";
import PlatformManager from "@/components/platforms/PlatformManager";
import ApiKeyManager from "@/components/settings/ApiKeyManager";

export const metadata = { title: "Settings" };
export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const [user, platformsResult, apiKeysResult] = await Promise.all([
    currentUser(),
    getUserPlatforms(),
    listApiKeys(),
  ]);
  const platforms = platformsResult.data || [];
  const apiKeys = apiKeysResult.data || [];

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Settings</h2>
        <p className="text-sm text-slate-600 mt-0.5">Manage your account and preferences</p>
      </div>

      {/* User banner */}
      <div className="card p-4 flex flex-wrap items-center gap-4">
        {user?.imageUrl && (
          <img src={user.imageUrl} alt={user.fullName || "User"} className="w-12 h-12 rounded-xl object-cover border border-slate-200" />
        )}
        <div>
          <p className="font-semibold text-slate-900">{user?.fullName || "Welcome"}</p>
          <p className="text-sm text-slate-600">{user?.emailAddresses?.[0]?.emailAddress}</p>
        </div>
        <div className="ml-auto">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" aria-hidden="true" />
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
            desc: "Powered by Clerk with MFA support, social login, and account protection.",
          },
          {
            icon: Database,
            title: "Data Isolation",
            desc: "Your transactions are private. No other user can ever access your data.",
          },
          {
            icon: Palette,
            title: "Focused Ledger UI",
            desc: "A high-contrast light workspace designed for daily clarity.",
          },
        ].map((item) => (
          <div key={item.title} className="card p-4">
            <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-800 border border-teal-200 flex items-center justify-center mb-3">
              <item.icon className="w-4 h-4" aria-hidden="true" />
            </div>
            <p className="font-semibold text-slate-900 text-sm mb-1">{item.title}</p>
            <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
          </div>
        ))}
      </div>

      {/* Platforms Management Section */}
      <div className="space-y-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">Platforms</h3>
          <p className="text-sm text-slate-500">
            Manage your custom and default payment platforms
          </p>
        </div>
        <PlatformManager initialPlatforms={platforms} />
      </div>

      {/* MCP API Keys Section */}
      <div className="space-y-3">
        <div>
          <h3 className="text-lg font-semibold text-slate-900">MCP Access</h3>
          <p className="text-sm text-slate-500">
            Connect your own MCP client to this dashboard's data
          </p>
        </div>
        <ApiKeyManager initialKeys={apiKeys} />
      </div>

      {/* Clerk UserProfile */}
      <div className="card p-0 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100">
          <h3 className="font-semibold text-slate-900">Account Settings</h3>
          <p className="text-sm text-slate-500 mt-0.5">Update your profile, password, and connected accounts</p>
        </div>
        <div className="p-4">
          <UserProfile
            routing="hash"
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
