// client/src/app/(public)/equipment/page.tsx
import { Suspense } from "react";
import {
  EquipmentExplorer,
  type PaginationMeta,
} from "@/components/equipment/EquipmentExplorer";
import type { EquipmentItem } from "@/types/equipment";

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function fetchInitialEquipment(query: URLSearchParams): Promise<{
  items: EquipmentItem[];
  pagination: PaginationMeta;
}> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";
  try {
    const res = await fetch(`${apiUrl}/equipment?${query.toString()}`, {
      cache: "no-store",
    });
    if (!res.ok) {
      return {
        items: [],
        pagination: { total: 0, page: 1, limit: 9, totalPages: 1 },
      };
    }
    const data = await res.json();
    return {
      items: (data.data ?? []) as EquipmentItem[],
      pagination: (data.pagination ?? {
        total: 0,
        page: 1,
        limit: 9,
        totalPages: 1,
      }) as PaginationMeta,
    };
  } catch {
    return {
      items: [],
      pagination: { total: 0, page: 1, limit: 9, totalPages: 1 },
    };
  }
}

export default async function AllEquipmentPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(resolvedParams)) {
    if (typeof value === "string" && value.trim()) {
      query.set(key, value);
    }
  }
  if (!query.has("page")) query.set("page", "1");
  if (!query.has("limit")) query.set("limit", "9");

  const initial = await fetchInitialEquipment(query);

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate-500">
          Loading equipment catalog...
        </div>
      }
    >
      <EquipmentExplorer
        initialItems={initial.items}
        initialPagination={initial.pagination}
      />
    </Suspense>
  );
}