/**
 * src/app/api/keep-alive/route.ts
 *
 * Daily database keep-alive. Supabase free-tier projects auto-pause after ~7 days
 * of inactivity; a paused database makes every data-backed page return 500. A cheap
 * scheduled query (see the `crons` entry in vercel.json) keeps the project active.
 *
 * Optional auth: if CRON_SECRET is set in the environment, the request must carry
 * `Authorization: Bearer <CRON_SECRET>` (Vercel Cron sends this automatically when
 * the variable exists). Without CRON_SECRET the route still works, so the keep-alive
 * never silently breaks on a missing env var.
 */
import { prisma } from "@/lib/prisma";
import { NextResponse, type NextRequest } from "next/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ ok: true, ts: new Date().toISOString() });
  } catch (err) {
    console.error("keep-alive: database ping failed:", err);
    return NextResponse.json({ ok: false, error: "database unreachable" }, { status: 503 });
  }
}
