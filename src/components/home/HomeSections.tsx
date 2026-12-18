//client/src/components/home/HomeSections.tsx
"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Camera,
  CalendarClock,
  CheckCircle2,
  Cpu,
  HardHat,
  MapPin,
  PartyPopper,
  ShieldCheck,
  Sparkles,
  Star,
  Tractor,
  Truck,
  Wallet,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import type { EquipmentItem } from "@/types/equipment";

const CATEGORIES = [
  { name: "Construction Equipment", count: "Excavators, lifts & drills", icon: HardHat },
  { name: "Photography Equipment", count: "Cinema cameras, lenses & lighting", icon: Camera },
  { name: "Vehicles & Transportation", count: "Cargo vans, trailers & utility trucks", icon: Truck },
  { name: "Agriculture Equipment", count: "Tractors, tillers & sprayers", icon: Tractor },
  { name: "Electronics", count: "Generators, PA systems & workstations", icon: Cpu },
  { name: "Event Equipment", count: "Tents, staging, seating & AV gear", icon: PartyPopper },
];

const WHY_CHOOSE_US = [
  {
    title: "Affordable Rental Prices",
    description: "Rent pro-grade gear at a fraction of purchase cost with transparent daily, weekly, and monthly rates.",
    icon: Wallet,
  },
  {
    title: "Verified Equipment Owners",
    description: "Every listing goes through admin inspection and approval before appearing in the public marketplace.",
    icon: ShieldCheck,
  },
  {
    title: "Flexible Rental Periods",
    description: "Book for a single day shoot, a week-long build, or a full-month seasonal project.",
    icon: CalendarClock,
  },
  {
    title: "Secure Stripe Payments",
    description: "Protected checkout with instant payment receipts and real-time booking status tracking.",
    icon: CheckCircle2,
  },
];

const REVIEWS = [
  {
    name: "Arif Rahman",
    role: "Site Supervisor",
    rating: 5,
    comment: "Booked a compact excavator for four days. Pickup was on time and the condition matched every spec listed.",
  },
  {
    name: "Nadia Chowdhury",
    role: "Commercial Filmmaker",
    rating: 5,
    comment: "Rented a full cinema lens kit over a weekend. Transparent pricing and smooth Stripe checkout saved our shoot.",
  },
  {
    name: "Tariq Hasan",
    role: "Event Coordinator",
    rating: 5,
    comment: "Sourced staging lights and backup generators in one place without calling five separate vendors.",
  },
  {
    name: "Farhana Islam",
    role: "Agri Operations Lead",
    rating: 4,
    comment: "Flexible weekly rates made seasonal tiller rental effortless. Will definitely book through GearGrid again.",
  },
];

interface HomeSectionsProps {
  featuredEquipment: EquipmentItem[];
}

export function HomeSections({ featuredEquipment }: HomeSectionsProps) {
  const router = useRouter();
  const { data: session } = authClient.useSession();

  const sessionRole = (
    (session?.user as { role?: string } | undefined)?.role ?? ""
  ).toLowerCase();

  const ownerCtaHref = !session?.user
    ? `/login?callbackUrl=${encodeURIComponent("/dashboard/become-owner")}`
    : sessionRole === "customer"
    ? "/dashboard/become-owner"
    : "/dashboard";

  const ownerCtaLabel =
    session?.user && sessionRole === "customer"
      ? "Become an Owner"
      : "Open Owner Dashboard";

  function handleViewDetails(equipmentId: string) {
    const target = `/equipment/${equipmentId}`;
    if (!session?.user) {
      router.push(`/login?callbackUrl=${encodeURIComponent(target)}`);
      return;
    }
    router.push(target);
  }

  return (
    <div className="bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* 1. Banner Section */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:py-24 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/40 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-amber-400">
              <Sparkles className="h-3.5 w-3.5" /> Verified Equipment Marketplace
            </span>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              Rent Heavy-Duty &amp; Pro Gear On Demand.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Connect directly with verified equipment owners across construction, film, agriculture, and events. Compare rates, check live stock, and book securely in minutes.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/equipment"
                className="rounded-lg bg-amber-500 px-6 py-3 text-sm font-semibold text-slate-950 hover:bg-amber-400 transition"
              >
                Browse All Equipment
              </Link>
              <Link
                href="/register"
                className="rounded-lg border border-slate-700 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-900 transition"
              >
                Create Free Account
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="relative"
          >
            <div className="relative h-80 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl sm:h-96">
              <Image
                src="https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1200&q=80"
                alt="Commercial construction machinery ready for rental"
                fill
                priority
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Featured Equipment Section (6 approved items) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Featured Equipment
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Admin-verified machinery and production gear ready for immediate booking.
            </p>
          </div>
          <Link
            href="/equipment"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-900 transition"
          >
            View All Equipment
          </Link>
        </div>

        {featuredEquipment.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-600 dark:border-slate-800 dark:text-slate-400">
            No approved equipment listed yet. Log in as an Owner to list gear and approve it from the Admin dashboard.
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredEquipment.map((item, idx) => (
              <motion.article
                key={item._id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm hover:shadow-md dark:border-slate-800 dark:bg-slate-900 transition"
              >
                <div className="relative h-52 w-full bg-slate-100 dark:bg-slate-800">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-slate-950/85 px-3 py-1 text-xs font-medium text-white">
                    {item.category}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" /> {item.location}
                      </span>
                      <span
                        className={`font-semibold ${
                          item.availableQuantity > 0
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        {item.availableQuantity > 0
                          ? `${item.availableQuantity} Available`
                          : "Out of Stock"}
                      </span>
                    </div>

                    <h3 className="line-clamp-1 text-lg font-bold text-slate-900 dark:text-white">
                      {item.name}
                    </h3>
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
                      onClick={() => handleViewDetails(item._id)}
                      className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400 transition cursor-pointer"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </section>

      {/* 3. Categories Section */}
      <section id="categories" className="bg-slate-50 py-16 dark:bg-slate-900/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Browse by Category
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Jump straight into specialized equipment fleets filtered for your job.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CATEGORIES.map((cat, idx) => {
              const Icon = cat.icon;
              return (
                <motion.div
                  key={cat.name}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.3, delay: idx * 0.04 }}
                >
                  <Link
                    href={`/equipment?category=${encodeURIComponent(cat.name)}`}
                    className="flex h-full items-start gap-4 rounded-2xl border border-slate-200 bg-white p-6 hover:border-amber-500 dark:border-slate-800 dark:bg-slate-900 transition"
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
                      <Icon className="h-6 w-6" />
                    </span>
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">
                        {cat.name}
                      </h3>
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                        {cat.count}
                      </p>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Why Choose Us Section */}
      <section id="why-choose-us" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Why Choose GearGrid
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Built to eliminate hidden rental fees, unverified listings, and booking friction.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_CHOOSE_US.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-slate-900 text-amber-400 dark:bg-amber-500 dark:text-slate-950">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. Extra Section 1: How It Works */}
      <section id="how-it-works" className="bg-slate-50 py-16 dark:bg-slate-900/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            How It Works
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Three straightforward steps from search to job-site delivery.
          </p>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Find & Filter Equipment",
                desc: "Search by title, location, category, rental period, or budget to compare verified listings.",
              },
              {
                step: "02",
                title: "Set Dates & Checkout via Stripe",
                desc: "Select your rental window and quantity. Pricing calculates automatically before secure Stripe payment.",
              },
              {
                step: "03",
                title: "Receive & Track Your Rental",
                desc: "Track active bookings, delivery details, and receipts directly from your Customer Dashboard.",
              },
            ].map((s) => (
              <div
                key={s.step}
                className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                <span className="text-sm font-extrabold text-amber-600 dark:text-amber-400">
                  STEP {s.step}
                </span>
                <h3 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                  {s.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Customer Reviews Section (4 reviews) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
          Customer Reviews
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Feedback from contractors, studios, and event teams renting on GearGrid.
        </p>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {REVIEWS.map((review) => (
            <div
              key={review.name}
              className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="flex items-center gap-1 text-amber-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${i < review.rating ? "fill-current" : "opacity-30"}`}
                    />
                  ))}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  &ldquo;{review.comment}&rdquo;
                </p>
              </div>
              <div className="mt-5 border-t border-slate-100 pt-3 dark:border-slate-800">
                <p className="text-sm font-bold text-slate-900 dark:text-white">{review.name}</p>
                <p className="text-xs text-slate-500">{review.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Extra Section 2: Trusted Equipment Owners CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-slate-900 px-8 py-12 text-white sm:flex sm:items-center sm:justify-between sm:px-12">
          <div className="max-w-xl space-y-2">
            <h2 className="text-2xl font-bold sm:text-3xl">
              Own Idle Machinery or Production Gear?
            </h2>
            <p className="text-sm text-slate-300">
              Turn underutilized equipment into recurring rental revenue with admin-verified listings and monthly earnings analytics.
            </p>
          </div>
          <div className="mt-6 sm:mt-0">
            <Link
              href={ownerCtaHref}
              className="inline-block rounded-lg bg-amber-500 px-6 py-3 text-sm font-semibold text-slate-950 hover:bg-amber-400 transition"
            >
              {ownerCtaLabel}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
