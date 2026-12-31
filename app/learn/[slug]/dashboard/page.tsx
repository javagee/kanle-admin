"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

interface Enrollment {
  id: string; course_id: string; payment_status: string;
  enrolled_at: string; completed_at: string | null;
  lms_courses: { id: string; title: string; thumbnail_url: string | null; total_lessons: number } | null;
}

const SERVICE_META: Record<string, { label: string; sub: string; color: string; accent: string; thumb: string; emoji: string }> = {
  epal: { label: "ePAL Books", sub: "English · Chinese · Malay · Math", color: "#7c3aed", accent: "#c4b5fd", thumb: "/epal-thumb.png", emoji: "📚" },
  erge: { label: "ErGe Books 二哥", sub: "Chinese early literacy · Bilingual", color: "#059669", accent: "#6ee7b7", thumb: "/erge-thumb.png", emoji: "🎵" },
};

export default function SchoolDashboardPage() {
  const { slug }                        = useParams<{ slug: string }>();
  const [enrollments, setEnrollments]   = useState<Enrollment[]>([]);
  const [loading, setLoading]           = useState(true);
  const [services, setServices]         = useState<string[]>([]);
  const [studentName, setStudentName]   = useState("");

  useEffect(() => {
    fetch(`/api/learn/services?tenant=${slug}`)
      .then(r => { if (r.status === 401) { window.location.href = `/learn/${slug}/login`; throw new Error("auth"); } return r.json(); })
      .then(d => { setServices(d.services ?? []); setStudentName(d.student?.name ?? ""); })
      .catch(() => {});

    fetch("/api/learn/enroll")
      .then(r => { if (r.status === 401) { window.location.href = `/learn/${slug}/login`; throw new Error("auth"); } return r.json(); })
      .then(d => { setEnrollments(d.enrollments ?? []); setLoading(false); })
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const logout = async () => {
    await fetch("/api/learn/auth", { method: "DELETE" });
    window.location.href = `/learn/${slug}`;
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg,#0d0820,#1a1035)" }}>
      <nav className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
        <Link href={`/learn/${slug}`} className="font-bold" style={{ color: "#a78bfa" }}>HipyHub Learn</Link>
        <div className="flex items-center gap-3">
          <Link href={`/learn/${slug}/certificates`} className="text-sm" style={{ color: "rgba(255,255,255,0.5)" }}>My Certificates</Link>
          <Link href={`/learn/${slug}`} className="text-sm" style={{ color: "rgba(255,255,255,0.5)" }}>Browse</Link>
          <button onClick={logout} className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>Sign out</button>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-4 py-10">
        {/* Greeting */}
        <h1 className="text-2xl font-bold text-white mb-1">
          {studentName ? `Hello, ${studentName.split(" ")[0]}! 👋` : "My Learning"}
        </h1>
        <p className="text-sm mb-8" style={{ color: "rgba(255,255,255,0.4)" }}>
          Ready to learn something today?
        </p>

        {/* My Books — digital reader services */}
        {services.length > 0 && (
          <div className="mb-10">
            <h2 className="text-white font-bold text-base mb-4">My Books</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {services.map(key => {
                const m = SERVICE_META[key];
                if (!m) return null;
                return (
                  <Link key={key} href={`/learn/${slug}/reader/${key}`}
                    className="group flex overflow-hidden rounded-2xl transition-all hover:-translate-y-1"
                    style={{ background: "rgba(255,255,255,0.05)", border: `1px solid ${m.color}55`, textDecoration: "none" }}>
                    <div className="w-32 flex-shrink-0 overflow-hidden" style={{ height: 110 }}>
                      <img src={m.thumb} alt={m.label} className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-300" />
                    </div>
                    <div className="flex flex-col justify-center px-4 py-3 flex-1">
                      <span className="text-xl mb-1">{m.emoji}</span>
                      <h3 className="font-bold text-sm mb-0.5" style={{ color: m.accent }}>{m.label}</h3>
                      <p className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>{m.sub}</p>
                      <span className="mt-2 text-xs font-semibold" style={{ color: m.accent }}>Open →</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        {/* LMS Courses */}
        <h2 className="text-white font-bold text-base mb-4">
          My Courses {enrollments.length > 0 && <span style={{ color: "rgba(255,255,255,0.35)", fontWeight: 400, fontSize: 13 }}>({enrollments.length} enrolled)</span>}
        </h2>

        {loading ? (
          <div className="text-center py-10" style={{ color: "rgba(255,255,255,0.35)" }}>Loading…</div>
        ) : enrollments.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-sm mb-4" style={{ color: "rgba(255,255,255,0.35)" }}>No courses enrolled yet</p>
            <Link href={`/learn/${slug}`} className="px-5 py-2.5 rounded-xl text-sm font-bold inline-block"
              style={{ background: "linear-gradient(135deg,#c084fc,#7c3aed)", color: "#fff" }}>
              Browse courses
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {enrollments.map(e => {
              const c = e.lms_courses;
              if (!c) return null;
              const isComplete   = !!e.completed_at;
              const needsPayment = e.payment_status === "pending_verification";
              return (
                <Link key={e.id} href={`/learn/${slug}/courses/${c.id}`}
                  className="flex gap-4 p-4 rounded-2xl transition-all hover:opacity-90"
                  style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>
                  <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0"
                    style={{ background: "rgba(167,139,250,0.15)" }}>
                    {c.thumbnail_url
                      ? <img src={c.thumbnail_url} alt="" className="w-full h-full object-cover" />
                      : <div className="w-full h-full flex items-center justify-center text-2xl">🎓</div>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-white text-sm mb-1">{c.title}</h3>
                    <div className="flex items-center gap-2">
                      {isComplete   && <span className="text-xs font-semibold" style={{ color: "#6ee7b7" }}>✓ Completed</span>}
                      {needsPayment && <span className="text-xs font-semibold" style={{ color: "#fbbf24" }}>⏳ Awaiting payment</span>}
                      {!isComplete && !needsPayment && <span className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>In progress</span>}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
