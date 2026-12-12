import { getUserPlatforms } from "@/actions/platforms";
import PlatformManager from "@/components/platforms/PlatformManager";

export const metadata = { title: "Platforms" };
export const dynamic = "force-dynamic";

export default async function PlatformsPage() {
  const result = await getUserPlatforms();
  const platforms = result.data || [];

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Platforms</h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Add, update, or remove your payment platforms. All forms, filters, and distribution charts sync automatically.
        </p>
      </div>

      <PlatformManager initialPlatforms={platforms} />
    </div>
  );
}
