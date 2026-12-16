// client/src/app/api/auth/token/route.ts
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { getServerSession } from "@/lib/session";

export async function GET() {
  try {
    const session = await getServerSession();
    if (!session?.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return NextResponse.json({ message: "Missing JWT_SECRET" }, { status: 500 });
    }

    const role = ((session.user as { role?: string }).role || "customer").toLowerCase();
    const token = jwt.sign(
      {
        sub: session.user.id,
        email: session.user.email,
        role,
      },
      secret,
      { expiresIn: "2h" }
    );

    return NextResponse.json({ token, role });
  } catch (error) {
    console.error("Failed to issue auth token:", error);
    return NextResponse.json({ message: "Failed to create session token" }, { status: 500 });
  }
}