"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

interface Course {
  id: string; title: string; title_zh: string | null; description: string | null;
  thumbnail_url: string | null; category: string | null; level: string;
  price_sgd: number; total_lessons: number; total_duration_min: number; is_featured: boolean;
}

const LEVEL_COLORS: Record<string, { bg: string; text: string }> = {
  beginner:     { bg: "rgba(52,211,153,0.15)",  text: "#6ee7b7" },
  intermediate: { bg: "rgba(251,191,36,0.15)",  text: "#fbbf24" },
  advanced:     { bg: "rgba(248,113,113,0.15)", text: "#f87171" },
};

const SERVICE_META: Record<string, {
  label: string; sub: string; color: string; accent: string; glow: string;
  thumb: string; emoji: string; badge: string; btnGrad: string;
  features: string[]; tags: string[];
}> = {
  epal: {
    label: "ePAL Books", sub: "Multilingual digital reader — English, Chinese, Malay & Math",
    color: "#7c3aed", accent: "#c4b5fd", glow: "rgba(124,58,237,0.35)",
    thumb: "/epal-thumb.png", emoji: "📚", badge: "ePAL Books",
    btnGrad: "linear-gradient(135deg,#7c3aed,#9333ea)",
    features: [
      "Nursery, K1 & K2 curriculum-aligned content",
      "English · Chinese · Malay · Math in one platform",
      "Readers, textbooks & activity books included",
      "Works on any browser — tablet, PC, Chromebook",
      "Windows 11 offline installer available (no internet needed)",
    ],
    tags: ["Nursery","K1","K2","English","Chinese","Malay","Math","Offline"],
  },
  erge: {
    label: "ErGe Books 二哥", sub: "Chinese early literacy — story-based, bilingual EN + 中文",
    color: "#059669", accent: "#6ee7b7", glow: "rgba(5,150,105,0.35)",
    thumb: "/erge-thumb.png", emoji: "🎵", badge: "ErGe Books",
    btnGrad: "linear-gradient(135deg,#059669,#10b981)",
    features: [
      "Nursery, K1 & K2 Chinese language programme",
      "Story-based learning with audio narration",
      "Bilingual — Chinese characters + English guide",
      "Phonics, vocabulary & comprehension built in",
      "Windows 11 offline installer available",
    ],
    tags: ["Nursery","K1","K2","Chinese","Bilingual","Audio","Offline"],
  },
};

export default function SchoolCataloguePage() {
  const { slug }                    = useParams<{ slug: string }>();
  const [courses, setCourses]       = useState<Course[]>([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState("");
  const [level, setLevel]           = useState("all");
  const [schoolName, setSchoolName] = useState("");
  const [services, setServices]     = useState<string[]>([]);

  const load = async (q = search, l = level) => {
    const params = new URLSearchParams({ tenant: slug });
    if (q) params.set("search", q);
    if (l !== "all") params.set("level", l);
    const res = await fetch(`/api/learn/courses?${params}`);
    const data = await res.json();
    setCourses(data.courses ?? []);
    setSchoolName(data.school_name ?? "");
    setLoading(false);
  };

  useEffect(() => {
    load();
    fetch(`/api/learn/services?tenant=${slug}`)
      .then(r => r.json())
      .then(d => { setServices(d.services ?? []); if (d.school_name) setSchoolName(d.school_name); })
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg,#0d0820 0%,#1a1035 50%,#0d0820 100%)" }}>

      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
        <div>
          <span className="text-white font-bold text-lg">{schoolName || "HipyHub"} </span>
          <span style={{ color: "#a78bfa" }} className="font-bold text-lg">Learn</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href={`/learn/${slug}/login`} className="text-sm px-4 py-1.5 rounded-xl font-semibold transition-all"
            style={{ color: "rgba(255,255,255,0.6)", border: "1px solid rgba(255,255,255,0.15)" }}>
            Sign in
          </Link>
          <Link href={`/learn/${slug}/register`} className="text-sm px-4 py-1.5 rounded-xl font-semibold transition-all"
            style={{ background: "linear-gradient(135deg,#c084fc,#7c3aed)", color: "#fff" }}>
            Join free
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <div className="text-center px-4 py-16">
        <h1 className="text-4xl font-extrabold text-white mb-3">Learn anything, anywhere</h1>
        <p className="text-lg mb-8" style={{ color: "rgba(255,255,255,0.5)" }}>Courses designed for your community</p>
        <div className="max-w-xl mx-auto flex gap-2">
          <input value={search} onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === "Enter" && load(search, level)}
            placeholder="Search courses…"
            className="flex-1 rounded-2xl px-5 py-3 text-sm text-white"
            style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", outline: "none" }} />
          <button onClick={() => load(search, level)}
            className="px-5 py-3 rounded-2xl text-sm font-bold"
            style={{ background: "linear-gradient(135deg,#c084fc,#7c3aed)", color: "#fff" }}>
            Search
          </button>
        </div>
      </div>

      {/* Digital Book Services — full vertical cards */}
      {services.length > 0 && (
        <div className="max-w-5xl mx-auto px-4 mb-4">
          <h2 className="text-white font-bold text-lg mb-5">Digital Books</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {services.map(key => {
              const m = SERVICE_META[key];
              if (!m) return null;
              return (
                <div key={key} className="group flex flex-col overflow-hidden rounded-2xl transition-transform hover:-translate-y-1"
                  style={{ background: "rgba(18,10,34,0.9)", border: `1px solid ${m.color}55` }}>

                  {/* Thumbnail */}
                  <div className="relative overflow-hidden" style={{ height: 220 }}>
                    <img src={m.thumb} alt={m.label}
                      className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500" />
                    <div style={{ position:"absolute", inset:0, background:"linear-gradient(to bottom, transparent 55%, rgba(18,10,34,0.95) 100%)" }} />
                    <span style={{
                      position:"absolute", top:14, left:14,
                      fontSize:10, fontWeight:800, letterSpacing:"0.08em", textTransform:"uppercase",
                      padding:"4px 10px", borderRadius:999,
                      background:"rgba(0,0,0,0.75)", color:"#fff", border:"1px solid rgba(255,255,255,0.3)",
                    }}>{m.badge}</span>
                  </div>

                  {/* Body */}
                  <div className="flex flex-col flex-1 p-6">
                    <div style={{ fontSize:28, marginBottom:8 }}>{m.emoji}</div>
                    <h3 className="font-extrabold text-xl mb-1" style={{ color: m.accent }}>{m.label}</h3>
                    <p className="text-sm mb-5" style={{ color:"rgba(255,255,255,0.45)" }}>{m.sub}</p>

                    {/* Features */}
                    <ul className="flex flex-col gap-2 mb-5">
                      {m.features.map(f => (
                        <li key={f} className="flex items-start gap-2.5" style={{ fontSize:13.5, color:"rgba(255,255,255,0.75)" }}>
                          <span style={{
                            flexShrink:0, width:18, height:18, borderRadius:"50%",
                            display:"flex", alignItems:"center", justifyContent:"center",
                            fontSize:10, fontWeight:800, marginTop:1,
                            background:`${m.color}33`, color:m.accent,
                          }}>✓</span>
                          {f}
                        </li>
                      ))}
                    </ul>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-1.5 mb-6">
                      {m.tags.map(t => (
                        <span key={t} style={{
                          fontSize:11, fontWeight:600, padding:"3px 10px", borderRadius:999,
                          border:"1px solid rgba(255,255,255,0.12)", color:"rgba(255,255,255,0.45)",
                        }}>{t}</span>
                      ))}
                    </div>

                    {/* CTA */}
                    <Link href={`/learn/${slug}/login`}
                      className="mt-auto block text-center font-bold py-3.5 rounded-xl transition-opacity hover:opacity-90"
                      style={{ background: m.btnGrad, color:"#fff", fontSize:15, textDecoration:"none",
                               boxShadow:`0 6px 24px ${m.glow}` }}>
                      Login to Access →
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Trust bar */}
      {services.length > 0 && (
        <div style={{ borderTop:"1px solid rgba(255,255,255,0.07)", borderBottom:"1px solid rgba(255,255,255,0.07)", padding:"24px 24px", textAlign:"center", background:"rgba(255,255,255,0.02)", margin:"32px 0" }}>
          <p style={{ fontSize:13, color:"rgba(255,255,255,0.4)", marginBottom:16 }}>Trusted by learning centres across Singapore &amp; Malaysia</p>
          <div style={{ display:"flex", justifyContent:"center", flexWrap:"wrap", gap:28 }}>
            {[["🔒","PDPA Compliant"],["📶","Works Offline"],["🖥️","Windows 11 Ready"],["🌐","Any Browser"],["🏫","Curriculum Aligned"],["🇸🇬","Singapore Hosted"]].map(([icon,label]) => (
              <div key={label} style={{ display:"flex", alignItems:"center", gap:8, fontSize:13, fontWeight:600, color:"rgba(255,255,255,0.6)" }}>
                <span style={{ fontSize:18 }}>{icon}</span>{label}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 pb-16">
        {/* Level filter */}
        <div className="flex gap-2 mb-8 justify-center flex-wrap">
          {["all", "beginner", "intermediate", "advanced"].map(l => (
            <button key={l} onClick={() => { setLevel(l); load(search, l); }}
              className="px-4 py-1.5 rounded-full text-sm font-semibold capitalize transition-all"
              style={level === l
                ? { background: "linear-gradient(135deg,#c084fc,#7c3aed)", color: "#fff" }
                : { background: "rgba(255,255,255,0.06)", color: "rgba(255,255,255,0.5)", border: "1px solid rgba(255,255,255,0.1)" }}>
              {l === "all" ? "All levels" : l}
            </button>
          ))}
        </div>

        {courses.filter(c => c.is_featured).length > 0 && (
          <div className="mb-10">
            <h2 className="text-white font-bold text-lg mb-4">Featured</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {courses.filter(c => c.is_featured).map(c => <CourseCard key={c.id} course={c} slug={slug} />)}
            </div>
          </div>
        )}

        <h2 className="text-white font-bold text-lg mb-4">
          {loading ? "Loading…" : `${courses.length} course${courses.length !== 1 ? "s" : ""}`}
        </h2>
        {loading ? (
          <div className="text-center py-16" style={{ color: "rgba(255,255,255,0.35)" }}>Loading courses…</div>
        ) : courses.length === 0 ? (
          <div className="text-center py-16" style={{ color: "rgba(255,255,255,0.35)" }}>No courses found</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {courses.map(c => <CourseCard key={c.id} course={c} slug={slug} />)}
          </div>
        )}
      </div>
      {/* Coming Soon */}
      <div style={{ maxWidth:680, margin:"48px auto 64px", padding:"0 24px", textAlign:"center" }}>
        <h2 style={{ fontSize:22, fontWeight:800, color:"rgba(255,255,255,0.5)", marginBottom:8 }}>More coming in 2027</h2>
        <p style={{ fontSize:14, color:"rgba(255,255,255,0.35)", marginBottom:24 }}>The HipyHub platform is expanding. Here&apos;s what&apos;s next for your learning centre.</p>
        <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
          {[
            { icon:"😊", title:"IPAL Feelings", sub:"Social-emotional learning — emotions, language, math, science", when:"Q1 2027" },
            { icon:"📄", title:"Worksheets", sub:"Printable activity packs aligned to each book unit", when:"Q1 2027" },
            { icon:"🎓", title:"Teacher LMS", sub:"Assign books, track progress, generate certificates", when:"Q2 2027" },
          ].map(c => (
            <div key={c.title} style={{ border:"1px solid rgba(255,255,255,0.08)", borderRadius:14, padding:"18px 24px", background:"rgba(255,255,255,0.03)", textAlign:"left" }}>
              <div style={{ fontSize:24, marginBottom:8 }}>{c.icon}</div>
              <div style={{ fontSize:14, fontWeight:700, color:"rgba(255,255,255,0.75)", marginBottom:4 }}>{c.title}</div>
              <div style={{ fontSize:12, color:"rgba(255,255,255,0.4)", marginBottom:8 }}>{c.sub}</div>
              <span style={{ display:"inline-block", fontSize:10, fontWeight:700, letterSpacing:"0.08em", textTransform:"uppercase", padding:"2px 8px", borderRadius:999, background:"rgba(251,191,36,0.15)", color:"#fbbf24", border:"1px solid rgba(251,191,36,0.25)" }}>{c.when}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CourseCard({ course: c, slug }: { course: Course; slug: string }) {
  const lc = LEVEL_COLORS[c.level] ?? LEVEL_COLORS.beginner;
  return (
    <Link href={`/learn/${slug}/courses/${c.id}`}
      className="group block rounded-2xl overflow-hidden transition-transform hover:-translate-y-1"
      style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>
      <div className="h-44 overflow-hidden" style={{ background: "rgba(167,139,250,0.12)" }}>
        {c.thumbnail_url
          ? <img src={c.thumbnail_url} alt={c.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
          : <div className="w-full h-full flex items-center justify-center text-5xl">🎓</div>}
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-bold text-white text-sm leading-snug">{c.title}</h3>
          <span className="text-xs px-2 py-0.5 rounded-full font-semibold capitalize flex-shrink-0"
            style={{ background: lc.bg, color: lc.text }}>{c.level}</span>
        </div>
        {c.title_zh && <p className="text-xs mb-2" style={{ color: "rgba(255,255,255,0.4)" }}>{c.title_zh}</p>}
        {c.description && <p className="text-xs mb-3 line-clamp-2" style={{ color: "rgba(255,255,255,0.45)" }}>{c.description}</p>}
        <div className="flex items-center justify-between text-xs">
          <span style={{ color: "rgba(255,255,255,0.35)" }}>{c.total_lessons} lessons</span>
          <span className="font-bold text-sm" style={{ color: c.price_sgd > 0 ? "#fbbf24" : "#6ee7b7" }}>
            {c.price_sgd > 0 ? `S$${c.price_sgd.toFixed(2)}` : "Free"}
          </span>
        </div>
      </div>
    </Link>
  );
}
