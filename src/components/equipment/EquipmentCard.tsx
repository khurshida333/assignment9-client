// client/src/components/equipment/EquipmentCard.tsx
"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { MapPin } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import type { EquipmentItem } from "@/types/equipment";

interface EquipmentCardProps {
  item: EquipmentItem;
}

export function EquipmentCard({ item }: EquipmentCardProps) {
  const router = useRouter();
  const { data: session } = authClient.useSession();

  const isAvailable = item.availableQuantity > 0;

  function handleViewDetails() {
    const target = `/equipment/${item._id}`;
    if (!session?.user) {
      router.push(`/login?callbackUrl=${encodeURIComponent(target)}`);
      return;
    }
    router.push(target);
  }

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm hover:shadow-md dark:border-slate-800 dark:bg-slate-900 transition">
      <div className="relative h-52 w-full bg-slate-100 dark:bg-slate-800">
        <Image
          src={item.image}
          alt={item.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover"
        />
        <span className="absolute left-3 top-3 rounded-full bg-slate-950/85 px-3 py-1 text-xs font-medium text-white">
          {item.category}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span className="line-clamp-1">{item.location}</span>
            </span>
            <span
              className={`shrink-0 font-semibold ${
                isAvailable
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-rose-600 dark:text-rose-400"
              }`}
            >
              {isAvailable ? `Available (${item.availableQuantity})` : "Unavailable"}
            </span>
          </div>

          <h2 className="line-clamp-1 text-lg font-bold text-slate-900 dark:text-white">
            {item.name}
          </h2>
          <p className="line-clamp-2 text-sm text-slate-600 dark:text-slate-400">
            {item.description}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
          <div>
            <span className="text-xl font-extrabold text-slate-900 dark:text-white">
              ${item.rentalPrice}
            </span>
            <span className="text-xs text-slate-500"> / {item.rentalType}</span>
          </div>

          <button
            type="button"
            onClick={handleViewDetails}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400 transition cursor-pointer"
          >
            View Details
          </button>
        </div>
      </div>
    </article>
  );
}