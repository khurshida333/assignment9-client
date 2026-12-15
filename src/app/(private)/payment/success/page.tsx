"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { apiFetch } from "@/lib/api-client";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const [statusMessage, setStatusMessage] = useState(
    "Verifying your Stripe payment..."
  );
  const [verified, setVerified] = useState(false);

  useEffect(() => {
    if (!sessionId) return;

    let active = true;
    apiFetch<{ message?: string }>("/bookings/confirm-payment", {
      method: "POST",
      auth: true,
      body: JSON.stringify({ sessionId }),
    })
      .then((res) => {
        if (!active) return;
        setVerified(true);
        setStatusMessage(
          res.message || "Payment confirmed and booking recorded!"
        );
      })
      .catch((err) => {
        if (!active) return;
        setStatusMessage(
          err instanceof Error ? err.message : "Payment verification pending."
        );
      });

    return () => {
      active = false;
    };
  }, [sessionId]);

  const displayedMessage = sessionId
    ? statusMessage
    : "Missing Stripe session ID.";

  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
        <h1 className="mt-4 text-2xl font-bold text-slate-900 dark:text-white">
          {verified ? "Booking Confirmed" : "Payment Status"}
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          {displayedMessage}
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/dashboard/customer/rentals"
            className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white dark:bg-amber-500 dark:text-slate-950"
          >
            View My Rentals
          </Link>
          <Link
            href="/equipment"
            className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-800 dark:border-slate-700 dark:text-slate-200"
          >
            Browse More Gear
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-xl px-4 py-20 text-center text-sm text-slate-500">
          Verifying payment details...
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}