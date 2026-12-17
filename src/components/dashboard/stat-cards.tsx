import { BookOpen, FileCheck2, School, Users, TrendingDown, TrendingUp, Minus } from "lucide-react"

function Delta({ value }: { value: number | null }) {
  if (value === null) {
    return <span className="text-[11px] font-medium text-slate-400">Belum ada pembanding</span>
  }
  const up = value > 0
  const flat = value === 0
  const Icon = flat ? Minus : up ? TrendingUp : TrendingDown
  const color = flat ? "text-slate-500" : up ? "text-emerald-600" : "text-red-500"
  return (
    <span className={`inline-flex items-center gap-1 text-[11px] font-semibold ${color}`}>
      <Icon className="h-3.5 w-3.5" />
      {flat ? "0%" : `${up ? "+" : ""}${value}%`} dari bulan lalu
    </span>
  )
}

export function StatCards({
  totalLessons,
  totalDocs,
  totalClasses,
  totalStudents,
  lessonsDelta,
  docsDelta,
}: {
  totalLessons: number
  totalDocs: number
  totalClasses: number
  totalStudents: number
  lessonsDelta: number | null
  docsDelta: number | null
}) {
  const cards = [
    {
      label: "Total Lesson",
      value: totalLessons,
      icon: BookOpen,
      iconWrap: "bg-blue-50 text-[#0B46C8]",
      delta: lessonsDelta,
      note: "lesson dibuat",
    },
    {
      label: "Dokumen Dibuat",
      value: totalDocs,
      icon: FileCheck2,
      iconWrap: "bg-emerald-50 text-emerald-600",
      delta: docsDelta,
      note: "output AI tersimpan",
    },
    {
      label: "Kelas Aktif",
      value: totalClasses,
      icon: School,
      iconWrap: "bg-violet-50 text-[#6D3FD1]",
      delta: null as number | null,
      note: "kelas terdaftar",
    },
    {
      label: "Siswa Terdata",
      value: totalStudents,
      icon: Users,
      iconWrap: "bg-orange-50 text-[#D96A00]",
      delta: null as number | null,
      note: "di semua kelas",
    },
  ]

  return (
    <section>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-base font-bold text-[#0A2670] sm:text-lg">Ringkasan</h2>
        <span className="text-xs text-slate-500">Data real dari akun Anda</span>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-[#E6EBF5] bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-slate-500">{card.label}</p>
                  <p className="mt-2 text-3xl font-bold tracking-tight text-[#0A2670]">{card.value}</p>
                </div>
                <span className={`grid h-10 w-10 place-items-center rounded-xl ${card.iconWrap}`}>
                  <Icon className="h-5 w-5" />
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between gap-2">
                <Delta value={card.delta} />
                <span className="text-[11px] text-slate-400">{card.note}</span>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
