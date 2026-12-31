"use client";

import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

const READER_URLS: Record<string, string> = {
  epal: "https://epal-books.pages.dev",
  erge: "https://erge-books.pages.dev",
};

const SERVICE_LABELS: Record<string, string> = {
  epal: "ePAL Books",
  erge: "ErGe Books",
};

export default function ReaderPage() {
  const { slug, service }         = useParams<{ slug: string; service: string }>();
  const router                    = useRouter();
  const [ready, setReady]         = useState(false);
  const [studentId, setStudentId] = useState<string | null>(null);
  const iframeRef                 = useRef<HTMLIFrameElement>(null);

  const readerUrl = READER_URLS[service];
  const label     = SERVICE_LABELS[service] ?? service;

  // Verify session + services access
  useEffect(() => {
    fetch(`/api/learn/services?tenant=${slug}`)
      .then(r => { if (!r.ok) throw new Error("auth"); return r.json(); })
      .then(d => {
        if (!d.student) { router.replace(`/learn/${slug}/login`); return; }
        if (!(d.services as string[]).includes(service)) { router.replace(`/learn/${slug}/dashboard`); return; }
        setStudentId(d.student.id);
        setReady(true);
      })
      .catch(() => router.replace(`/learn/${slug}/login`));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, service]);

  // postMessage bridge: reader → Supabase reading session
  useEffect(() => {
    if (!ready || !studentId) return;

    const handler = (e: MessageEvent) => {
      if (!e.data || e.data.type !== "HIPYHUB_PROGRESS") return;
      fetch("/api/learn/reading-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tenant_slug:  slug,
          service_key:  service,
          book_slug:    e.data.book_slug  ?? "unknown",
          page:         e.data.page       ?? null,
          duration_sec: e.data.duration_sec ?? 0,
        }),
      }).catch(() => {});
    };

    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, [ready, studentId, slug, service]);

  if (!readerUrl) return (
    <div style={{ minHeight: "100vh", background: "#0d0820", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div className="text-center">
        <p className="text-white text-lg font-bold mb-4">Unknown reader: {service}</p>
        <Link href={`/learn/${slug}/dashboard`} style={{ color: "#a78bfa" }}>← Back to dashboard</Link>
      </div>
    </div>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: "#000" }}>
      {/* Slim top bar */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 16px", background: "rgba(9,5,15,0.95)", borderBottom: "1px solid rgba(255,255,255,0.08)", flexShrink: 0 }}>
        <Link href={`/learn/${slug}/dashboard`}
          style={{ color: "#a78bfa", fontSize: 13, fontWeight: 600, textDecoration: "none" }}>
          ← Dashboard
        </Link>
        <span style={{ color: "rgba(255,255,255,0.6)", fontSize: 13, fontWeight: 600 }}>{label}</span>
        <span style={{ fontSize: 13, color: "rgba(255,255,255,0.3)" }}>ABC Learning Centre</span>
      </div>

      {/* Reader iframe */}
      {!ready ? (
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", color: "rgba(255,255,255,0.4)", fontSize: 14 }}>
          Loading…
        </div>
      ) : (
        <iframe
          ref={iframeRef}
          src={readerUrl}
          title={label}
          style={{ flex: 1, border: "none", width: "100%", display: "block" }}
          allow="autoplay; fullscreen"
        />
      )}
    </div>
  );
}
