"use client"

import { useMemo, useState } from "react"
import type { LessonSummary } from "./types"

type RangeKey = "30" | "7"

function dayKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}

export function ActivityChart({ lessons }: { lessons: LessonSummary[] }) {
  const [range, setRange] = useState<RangeKey>("30")
  const days = range === "7" ? 7 : 30

  const series = useMemo(() => {
    const now = new Date()
    const points: { label: string; key: string; value: number }[] = []
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)
      points.push({
        key: dayKey(d),
        label: d.toLocaleDateString("id-ID", { day: "numeric", month: "short" }),
        value: 0,
      })
    }
    const map = new Map(points.map((p) => [p.key, p]))
    for (const l of lessons) {
      const k = dayKey(new Date(l.created_at))
      const p = map.get(k)
      if (p) p.value += 1
    }
    return points
  }, [lessons, days])

  const max = Math.max(1, ...series.map((p) => p.value))
  const total = series.reduce((s, p) => s + p.value, 0)
  const hasData = total > 0

  const w = 640
  const h = 220
  const pad = { l: 36, r: 16, t: 16, b: 28 }
  const iw = w - pad.l - pad.r
  const ih = h - pad.t - pad.b
  const coords = series.map((p, i) => {
    const x = pad.l + (i / Math.max(1, series.length - 1)) * iw
    const y = pad.t + ih - (p.value / max) * ih
    return { ...p, x, y }
  })
  const line = coords.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ")
  const area = `${line} L ${coords[coords.length - 1].x.toFixed(1)} ${(pad.t + ih).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(pad.t + ih).toFixed(1)} Z`
  const yTicks = [0, Math.ceil(max / 2), max]

  return (
    <div className="rounded-2xl border border-[#E6EBF5] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-[#0A2670]">Tren Aktivitas Lesson</h3>
          <p className="mt-0.5 text-xs text-slate-500">Jumlah lesson yang dibuat per hari.</p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={range}
            onChange={(e) => setRange(e.target.value as RangeKey)}
            className="h-9 rounded-lg border border-[#E6EBF5] bg-[#F8FAFF] px-2.5 text-xs font-medium text-slate-700 outline-none focus:border-[#0B46C8]"
          >
            <option value="30">30 hari terakhir</option>
            <option value="7">7 hari terakhir</option>
          </select>
        </div>
      </div>

      <div className="mt-4">
        {!hasData ? (
          <div className="flex h-[240px] items-center justify-center rounded-xl border border-dashed border-[#d7deea] bg-[#F8FAFF] px-4 text-center">
            <div>
              <p className="font-semibold text-[#0A2670]">Belum ada data aktivitas</p>
              <p className="mt-1 text-sm text-slate-500">Buat lesson pertama untuk melihat tren di sini.</p>
            </div>
          </div>
        ) : (
          <div className="w-full">
            <svg viewBox={`0 0 ${w} ${h}`} className="h-auto w-full" role="img" aria-label="Grafik tren aktivitas lesson">
              <defs>
                <linearGradient id="areaFill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#0B46C8" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#0B46C8" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              {yTicks.map((t) => {
                const y = pad.t + ih - (t / max) * ih
                return (
                  <g key={t}>
                    <line x1={pad.l} x2={w - pad.r} y1={y} y2={y} stroke="#E6EBF5" strokeDasharray="4 4" />
                    <text x={pad.l - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#94A3B8">
                      {t}
                    </text>
                  </g>
                )
              })}
              <path d={area} fill="url(#areaFill)" />
              <path d={line} fill="none" stroke="#0B46C8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              {coords.map((p, i) => {
                const showDot = p.value > 0
                const showLabel = days === 7 ? true : i % 5 === 0 || i === coords.length - 1
                return (
                  <g key={p.key}>
                    {showDot && <circle cx={p.x} cy={p.y} r="3.5" fill="#0B46C8" stroke="#fff" strokeWidth="2" />}
                    {showLabel && (
                      <text x={p.x} y={h - 6} textAnchor="middle" fontSize="9" fill="#94A3B8">
                        {p.label.replace(".", "")}
                      </text>
                    )}
                  </g>
                )
              })}
            </svg>
          </div>
        )}
      </div>
      <div className="mt-3 flex items-center gap-4 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-[#0B46C8]" />Lesson dibuat</span>
        <span>Total periode: <span className="font-semibold text-[#0A2670]">{total}</span></span>
      </div>
    </div>
  )
}
