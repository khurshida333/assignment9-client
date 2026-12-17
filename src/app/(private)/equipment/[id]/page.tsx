// client/src/app/(private)/equipment/[id]/page.tsx
import { Suspense } from "react";
import { notFound } from "next/navigation";
import jwt from "jsonwebtoken";
import { requireSession } from "@/lib/session";
import { EquipmentDetailView } from "@/components/equipment/EquipmentDetailView";
import type { EquipmentItem } from "@/types/equipment";

export const instant = false;

async function EquipmentDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { session, role } = await requireSession();
  const { id } = await params;

  const secret = process.env.JWT_SECRET;
  const token =
    secret && session?.user
      ? jwt.sign(
          {
            sub: session.user.id,
            email: session.user.email,
            role: role.toLowerCase(),
          },
          secret,
          { expiresIn: "2h" }
        )
      : null;

  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";
  const res = await fetch(`${apiUrl}/equipment/${id}`, {
    cache: "no-store",
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  if (!res.ok) {
    notFound();
  }

  const json = (await res.json()) as { data?: EquipmentItem };
  if (!json.data) {
    notFound();
  }

  return <EquipmentDetailView equipment={json.data} />;
}

export default function EquipmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-slate-500">
          Loading equipment details...
        </div>
      }
    >
      <EquipmentDetailContent params={params} />
    </Suspense>
  );
}