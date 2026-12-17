import Link from "next/link"
import { ArrowRight, BarChart3, BookOpen, FileText, Settings } from "lucide-react"

const ACTIONS = [
  {
    title: "Buat Bahan Ajar",
    description: "Buat lesson baru dan generate RPP, modul, soal, dan lainnya.",
    href: "#buat-bahan-ajar",
    cta: "Mulai buat",
    icon: BookOpen,
    iconBg: "bg-blue-100 text-[#0B46C8]",
    cardBg: "bg-[#EEF4FF]",
    ctaClass: "bg-[#0B46C8] hover:bg-[#093aab] text-white",
  },
  {
    title: "Lesson Saya",
    description: "Lihat dan lanjutkan lesson yang sudah Anda buat.",
    href: "/dashboard/lessons",
    cta: "Lihat lesson",
    icon: FileText,
    iconBg: "bg-emerald-100 text-emerald-700",
    cardBg: "bg-[#ECFDF3]",
    ctaClass: "bg-[#16A34A] hover:bg-[#15803d] text-white",
  },
  {
    title: "Data Kelas",
    description: "Kelola siswa, nilai, presensi, jurnal, dan rekap rapor.",
    href: "/dashboard/classes",
    cta: "Kelola kelas",
    icon: BarChart3,
    iconBg: "bg-violet-100 text-[#6D3FD1]",
    cardBg: "bg-[#F5F1FF]",
    ctaClass: "bg-[#6D3FD1] hover:bg-[#5b2fbf] text-white",
  },
  {
    title: "Pengaturan AI",
    description: "Atur provider, model, dan API key untuk fitur generate.",
    href: "/dashboard/settings",
    cta: "Buka pengaturan",
    icon: Settings,
    iconBg: "bg-orange-100 text-[#D96A00]",
    cardBg: "bg-[#FFF7ED]",
    ctaClass: "bg-[#F7870F] hover:bg-[#e07500] text-white",
  },
] as const

export function QuickActions() {
  return (
    <section>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-base font-bold text-[#0A2670] sm:text-lg">Aksi Cepat</h2>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {ACTIONS.map((action) => {
          const Icon = action.icon
          const isAnchor = action.href.startsWith("#")
          const Cta = (
            <span
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${action.ctaClass}`}
            >
              {action.cta}
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          )
          return (
            <div
              key={action.title}
              className={`rounded-2xl border border-[#E6EBF5] ${action.cardBg} p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]`}
            >
              <div className={`grid h-10 w-10 place-items-center rounded-xl ${action.iconBg}`}>
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-3 text-[15px] font-bold text-[#0A2670]">{action.title}</h3>
              <p className="mt-1 min-h-[40px] text-sm leading-relaxed text-slate-600">
                {action.description}
              </p>
              <div className="mt-4">
                {isAnchor ? (
                  <a href={action.href}>{Cta}</a>
                ) : (
                  <Link href={action.href}>{Cta}</Link>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
