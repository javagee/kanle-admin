/**
 * GET /api/learn/services?tenant=<slug>
 * Returns active services (epal, erge, …) for a school tenant.
 * Also returns student session info if logged in.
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

export async function GET(req: NextRequest) {
  const tenantSlug = new URL(req.url).searchParams.get("tenant");
  if (!tenantSlug) return NextResponse.json({ error: "tenant required" }, { status: 400 });

  const db = supabaseAdmin();

  const { data: tenant } = await db
    .from("tenants")
    .select("id, name")
    .eq("slug", tenantSlug)
    .single();

  if (!tenant) return NextResponse.json({ error: "School not found" }, { status: 404 });

  const { data: rows } = await db
    .from("school_service_assignments")
    .select("service_key")
    .eq("tenant_id", tenant.id)
    .eq("active", true);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const session = await getIronSession<any>(await cookies(), SESSION_OPTS);
  const student = session.studentId
    ? { id: session.studentId, name: session.studentName }
    : null;

  return NextResponse.json({
    school_name: tenant.name,
    services: (rows ?? []).map(r => r.service_key),
    student,
  });
}
