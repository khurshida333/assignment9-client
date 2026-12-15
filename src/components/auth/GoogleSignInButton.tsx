// client/src/components/auth/GoogleSignInButton.tsx
"use client";

import { useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

interface GoogleSignInButtonProps {
  callbackUrl?: string;
  label?: string;
}

export function GoogleSignInButton({
  callbackUrl = "/dashboard",
  label = "Continue with Google",
}: GoogleSignInButtonProps) {
  const [loading, setLoading] = useState(false);

  async function handleGoogleLogin() {
    setLoading(true);
    try {
      const safeCallback = callbackUrl.startsWith("/") ? callbackUrl : "/dashboard";
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: safeCallback,
      });

      if (error) {
        toast.error(error.message || "Google sign-in failed.");
        setLoading(false);
      }
    } catch {
      toast.error("Unable to start Google sign-in.");
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleGoogleLogin}
      disabled={loading}
      className="w-full flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-60 transition cursor-pointer"
    >
      <span>{loading ? "Redirecting to Google..." : label}</span>
    </button>
  );
}