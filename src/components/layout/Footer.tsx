//src/components/layout/Footer.tsx
import { Suspense } from "react";
import { cacheLife } from "next/cache";
import Link from "next/link";
import { Wrench } from "lucide-react";

async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-slate-950">
              <Wrench className="h-4 w-4" />
            </span>
            <span className="text-lg font-extrabold text-white">GearGrid</span>
          </div>
          <p className="text-sm text-slate-400">
            Verified peer-to-peer and commercial equipment rentals with transparent pricing and Stripe checkout.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Marketplace</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-400">
            <li><Link href="/equipment" className="hover:text-white">All Equipment</Link></li>
            <li><Link href="/#categories" className="hover:text-white">Categories</Link></li>
            <li><Link href="/#how-it-works" className="hover:text-white">How It Works</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Account</h3>
          <ul className="mt-3 space-y-2 text-sm text-slate-400">
            <li><Link href="/login" className="hover:text-white">Login</Link></li>
            <li><Link href="/register" className="hover:text-white">Register</Link></li>
            <li><Link href="/dashboard" className="hover:text-white">Dashboard</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Follow Us</h3>
          <div className="mt-3 flex items-center gap-3">
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="X"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 text-slate-300 transition hover:border-amber-500 hover:text-white"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-slate-900 py-5 text-center text-xs text-slate-500">
        ©{" "}
        <Suspense fallback="2026">
          <CopyrightYear />
        </Suspense>{" "}
        GearGrid Equipment Rental Platform. All rights reserved.
      </div>
    </footer>
  );
}