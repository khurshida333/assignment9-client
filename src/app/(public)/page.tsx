// client/src/app/(public)/page.tsx
import { Suspense } from "react";
import { HomeSections } from "@/components/home/HomeSections";
import type { EquipmentItem } from "@/types/equipment";

async function getFeaturedEquipment(): Promise<EquipmentItem[]> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";
  try {
    const res = await fetch(`${apiUrl}/equipment/featured`, {
      cache: "no-store",
    });
    if (!res.ok) return [];
    const json = (await res.json()) as { data?: EquipmentItem[] };
    return json.data ?? [];
  } catch {
    return [];
  }
}

async function FeaturedHomeContent() {
  const featuredEquipment = await getFeaturedEquipment();
  return <HomeSections featuredEquipment={featuredEquipment} />;
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-sm text-slate-500">
          Loading marketplace...
        </div>
      }
    >
      <FeaturedHomeContent />
    </Suspense>
  );
}