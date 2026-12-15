// client/src/app/(public)/page.tsx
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

export default async function HomePage() {
  const featuredEquipment = await getFeaturedEquipment();
  return <HomeSections featuredEquipment={featuredEquipment} />;
}