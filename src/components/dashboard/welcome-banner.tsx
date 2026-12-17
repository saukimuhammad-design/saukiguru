"use client"

import Link from "next/link"
import { BookOpen, Plus, School, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"

export function WelcomeBanner({
  name,
  lessonCount,
  classCount,
  onPrimaryAction,
}: {
  name: string
  lessonCount: number
  classCount: number
  onPrimaryAction: () => void
}) {
  const firstName = name.split(/\s+/).filter(Boolean)[0] || "Guru"

  return (
    <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0B46C8] via-[#1558d6] to-[#2f6fe8] p-5 text-white shadow-[0_10px_30px_-18px_rgba(11,70,200,0.8)] sm:p-6 lg:p-7">
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
      <div className="pointer-events-none absolute right-[18%] top-6 h-24 w-24 rounded-full bg-white/10" />
      <div className="pointer-events-none absolute bottom-0 right-[28%] h-28 w-28 rounded-full bg-[#7fb0ff]/20" />

      <div className="relative grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end">
        <div className="max-w-xl">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3 py-1 text-[11px] font-semibold tracking-wide text-blue-50 ring-1 ring-white/15">
            <Sparkles className="h-3.5 w-3.5" />
            Portal Guru
          </p>
          <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
            Selamat datang, {firstName}!
          </h2>
          <p className="mt-2 max-w-lg text-sm leading-relaxed text-blue-100 sm:text-[15px]">
            Siapkan bahan ajar, kelola kelas, dan pantau progres pembelajaran dari satu dashboard.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button
              type="button"
              onClick={onPrimaryAction}
              className="h-11 gap-2 rounded-xl bg-white px-5 text-[#0B46C8] hover:bg-blue-50"
            >
              <Plus className="h-4 w-4" />
              Buat Bahan Ajar
            </Button>
            <Link
              href="/dashboard/classes"
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-white/25 bg-white/5 px-5 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              <School className="h-4 w-4" />
              Data Kelas
            </Link>
          </div>
        </div>

        <div className="relative flex items-end justify-start gap-3 lg:justify-end">
          {/* Decorative illustration */}
          <div className="relative hidden h-[170px] w-full max-w-[420px] sm:block">
            <div className="absolute bottom-0 left-6 right-0 top-0">
              <svg viewBox="0 0 420 170" className="h-full w-full" aria-hidden="true">
                <defs>
                  <linearGradient id="b1" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0.04" />
                  </linearGradient>
                </defs>
                <circle cx="320" cy="70" r="58" fill="url(#b1)" />
                <circle cx="320" cy="70" r="44" fill="rgba(255,255,255,0.08)" />
                {/* book stack */}
                <rect x="250" y="108" width="140" height="16" rx="4" fill="rgba(255,255,255,0.25)" />
                <rect x="260" y="90" width="120" height="16" rx="4" fill="rgba(255,255,255,0.18)" />
                <rect x="272" y="72" width="96" height="16" rx="4" fill="rgba(255,255,255,0.12)" />
                {/* person abstract */}
                <circle cx="210" cy="58" r="16" fill="rgba(255,255,255,0.85)" />
                <path d="M182 128c0-22 12-38 28-38s28 16 28 38" fill="rgba(255,255,255,0.75)" />
                <rect x="150" y="118" width="40" height="10" rx="3" fill="rgba(255,255,255,0.18)" />
                <rect x="120" y="98" width="54" height="36" rx="5" fill="rgba(255,255,255,0.14)" />
                <path d="M126 106h42M126 114h30" stroke="rgba(255,255,255,0.45)" strokeWidth="2" strokeLinecap="round" />
                {/* sparkles */}
                <path d="M92 36l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="rgba(255,255,255,0.7)" />
                <path d="M370 28l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" fill="rgba(255,255,255,0.55)" />
              </svg>
            </div>

            {/* floating cards */}
            <div className="absolute left-0 top-3 w-[168px] rounded-xl border border-white/25 bg-white/95 px-3.5 py-3 text-slate-800 shadow-lg backdrop-blur">
              <div className="flex items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-blue-50 text-[#0B46C8]">
                  <BookOpen className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">Lesson dibuat</p>
                  <p className="mt-1 text-2xl font-bold leading-none text-[#0A2670]">{lessonCount}</p>
                </div>
              </div>
            </div>

            <div className="absolute bottom-3 left-[34%] w-[160px] rounded-xl border border-white/25 bg-white/95 px-3.5 py-3 text-slate-800 shadow-lg backdrop-blur">
              <div className="flex items-start gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-600">
                  <School className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">Kelas aktif</p>
                  <p className="mt-1 text-2xl font-bold leading-none text-[#0A2670]">{classCount}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Mobile compact stats */}
          <div className="grid w-full grid-cols-2 gap-3 sm:hidden">
            <div className="rounded-xl bg-white/12 px-3 py-3 ring-1 ring-white/15">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-blue-100">Lesson</p>
              <p className="mt-1 text-2xl font-bold">{lessonCount}</p>
            </div>
            <div className="rounded-xl bg-white/12 px-3 py-3 ring-1 ring-white/15">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-blue-100">Kelas</p>
              <p className="mt-1 text-2xl font-bold">{classCount}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
