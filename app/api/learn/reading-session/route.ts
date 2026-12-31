/**
 * POST /api/learn/reading-session
 * Records a reading event forwarded from the ePAL/ErGe reader iframe via postMessage.
 * Body: { tenant_slug, service_key, book_slug, page?, duration_sec? }
 */
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { getIronSession } from "iron-session";
import { cookies } from "next/headers";

export const dynamic = "force-dynamic";

const SESSION_OPTS = {
  password: process.env.ADMIN_SESSION_SECRET || "change-me-min-32-chars-long-secret!!",
  cookieName: "hipyhub_learn_session",
  cookieOptions: { secure: process.env.NODE_ENV === "production", maxAge: 60 * 60 * 24 * 7 },
};

export async function POST(req: NextRequest) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const session = await getIronSession<any>(await cookies(), SESSION_OPTS);
  if (!session.studentId) return NextResponse.json({ error: "Unauthenticated" }, { status: 401 });

  const { tenant_slug, service_key, book_slug, page, duration_sec } = await req.json();
  if (!service_key || !book_slug) return NextResponse.json({ error: "service_key and book_slug required" }, { status: 400 });

  const db = supabaseAdmin();

  // Resolve tenant_id
  const { data: tenant } = await db.from("tenants").select("id").eq("slug", tenant_slug).single();
  if (!tenant) return NextResponse.json({ error: "tenant not found" }, { status: 404 });

  await db.from("student_reading_sessions").insert({
    tenant_id:    tenant.id,
    student_id:   session.studentId,
    service_key,
    book_slug,
    page:         page         ?? null,
    duration_sec: duration_sec ?? 0,
  });

  return NextResponse.json({ ok: true });
}
