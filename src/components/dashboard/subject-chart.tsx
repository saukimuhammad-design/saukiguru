"use client"

import { useMemo } from "react"
import type { LessonSummary } from "./types"

const COLORS = ["#0B46C8", "#16A34A", "#F7870F", "#6D3FD1", "#0EA5A5", "#DC4A4A"]

export function SubjectChart({ lessons }: { lessons: LessonSummary[] }) {
  const data = useMemo(() => {
    const counts = new Map<string, number>()
    for (const l of lessons) {
      const key = l.subject?.trim() || "Lainnya"
      counts.set(key, (counts.get(key) ?? 0) + 1)
    }
    return Array.from(counts.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6)
  }, [lessons])

  const total = data.reduce((s, d) => s + d.value, 0)
  const hasData = total > 0

  const size = 180
  const cx = size / 2
  const cy = size / 2
  const r = 68
  const stroke = 26
  const circ = 2 * Math.PI * r

  const segments = useMemo(() => {
    const fracs = data.map((d) => (total > 0 ? d.value / total : 0))
    return data.map((d, i) => {
      const dash = fracs[i] * circ
      const offset = fracs.slice(0, i).reduce((sum, f) => sum + f * circ, 0)
      return {
        ...d,
        color: COLORS[i % COLORS.length],
        dash,
        offset,
        pct: Math.round(fracs[i] * 100),
      }
    })
  }, [data, total, circ])

  return (
    <div className="rounded-2xl border border-[#E6EBF5] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div>
        <h3 className="text-base font-bold text-[#0A2670]">Sebaran Mata Pelajaran</h3>
        <p className="mt-0.5 text-xs text-slate-500">Komposisi lesson berdasarkan mata pelajaran.</p>
      </div>

      {!hasData ? (
        <div className="mt-4 flex h-[240px] items-center justify-center rounded-xl border border-dashed border-[#d7deea] bg-[#F8FAFF] px-4 text-center">
          <div>
            <p className="font-semibold text-[#0A2670]">Belum ada data</p>
            <p className="mt-1 text-sm text-slate-500">Sebaran mapel akan muncul setelah lesson dibuat.</p>
          </div>
        </div>
      ) : (
        <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row sm:items-center">
          <div className="relative shrink-0">
            <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Grafik sebaran mata pelajaran">
              <circle cx={cx} cy={cy} r={r} fill="none" stroke="#EEF2F8" strokeWidth={stroke} />
              <g transform={`rotate(-90 ${cx} ${cy})`}>
                {segments.map((s) => (
                  <circle
                    key={s.name}
                    cx={cx}
                    cy={cy}
                    r={r}
                    fill="none"
                    stroke={s.color}
                    strokeWidth={stroke}
                    strokeDasharray={`${s.dash} ${circ - s.dash}`}
                    strokeDashoffset={-s.offset}
                    strokeLinecap="butt"
                  />
                ))}
              </g>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-[#0A2670]">{total}</span>
              <span className="text-[10px] font-medium uppercase tracking-wide text-slate-500">Lesson</span>
            </div>
          </div>

          <div className="min-w-0 flex-1 space-y-2.5">
            {segments.map((s) => (
              <div key={s.name} className="flex items-center gap-2.5">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: s.color }} />
                <span className="min-w-0 flex-1 truncate text-sm text-slate-700">{s.name}</span>
                <span className="text-xs font-semibold text-slate-500">{s.value}</span>
                <span className="w-9 text-right text-xs text-slate-400">{s.pct}%</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
