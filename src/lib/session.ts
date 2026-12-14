// client/src/lib/session.ts
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";

export type AppRole = "customer" | "owner" | "admin";

export async function getServerSession() {
  return auth.api.getSession({
    headers: await headers(),
  });
}

export async function requireSession(allowedRoles?: AppRole[]) {
  const session = await getServerSession();

  if (!session?.user) {
    redirect("/login");
  }

  const role = ((session.user as { role?: string }).role as AppRole) ?? "customer";
  if (allowedRoles && !allowedRoles.includes(role)) {
    redirect("/dashboard");
  }

  return { session, role };
}