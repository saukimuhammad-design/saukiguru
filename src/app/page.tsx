import Link from "next/link"
import {
  Award,
  Book,
  BookOpen,
  Briefcase,
  CalendarDays,
  CalendarRange,
  Clipboard,
  ClipboardList,
  CheckSquare,
  FileCheck,
  FileText,
  Folder,
  GraduationCap,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  List,
  Presentation,
  RotateCcw,
  Route,
  Sparkles,
  Star,
} from "lucide-react"
import { APP_NAME, SCHOOL_NAME, SCHOOL_YEAR } from "@/lib/brand"
import { ALL_OUTPUT_TYPES } from "@/lib/utils"

const ICONS = {
  "file-text": FileText,
  presentation: Presentation,
  "help-circle": HelpCircle,
  clipboard: Clipboard,
  "check-square": CheckSquare,
  image: ImageIcon,
  "rotate-ccw": RotateCcw,
  star: Star,
  list: List,
  route: Route,
  "calendar-range": CalendarRange,
  "calendar-days": CalendarDays,
  layers: Layers,
  book: Book,
  "clipboard-list": ClipboardList,
  "file-check": FileCheck,
  award: Award,
  briefcase: Briefcase,
  folder: Folder,
} as const

export default function HomePage() {
  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-slate-50 p-4 sm:p-6">
      <div className="w-full max-w-4xl space-y-6 rounded-2xl border border-blue-100 bg-white/90 p-5 shadow-sm backdrop-blur sm:space-y-8 sm:p-10">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="grid h-16 w-16 place-items-center rounded-2xl bg-blue-50 text-blue-700">
            <GraduationCap className="h-9 w-9" />
          </span>
          <h1 className="text-3xl font-bold text-slate-900 sm:text-4xl">{APP_NAME}</h1>
          <p className="text-sm font-semibold text-slate-600">
            {SCHOOL_NAME} • {SCHOOL_YEAR}
          </p>
          <p className="max-w-xl text-sm text-slate-600 sm:text-base">
            Buat RPP, modul ajar, CP/ATP, Prota, Promes, soal, LKPD, dan dokumen supervisi dalam
            hitungan menit dengan bantuan AI — lengkap dengan Data Kelas, nilai, presensi, jurnal,
            dan rekap rapor.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
          <Link
            href="/auth/login"
            className="group flex min-h-[170px] flex-col rounded-2xl border-2 border-slate-200 bg-white p-5 transition hover:border-blue-400 active:scale-[0.99] sm:p-6"
          >
            <span className="mb-3 grid h-12 w-12 place-items-center rounded-xl bg-blue-50 text-blue-700">
              <BookOpen className="h-6 w-6" />
            </span>
            <div className="text-2xl font-bold text-slate-900">Saya Guru</div>
            <div className="mb-4 mt-1 text-sm text-slate-600 sm:text-base">
              Masuk untuk membuat dan mengelola bahan ajar.
            </div>
            <div className="mt-auto inline-flex min-h-11 items-center justify-center self-start rounded-xl bg-blue-700 px-5 py-2 font-semibold text-white group-hover:bg-blue-800 sm:self-auto">
              Masuk →
            </div>
          </Link>

          <Link
            href="/auth/signup"
            className="group flex min-h-[170px] flex-col rounded-2xl border-2 border-slate-200 bg-white p-5 transition hover:border-blue-400 active:scale-[0.99] sm:p-6"
          >
            <span className="mb-3 grid h-12 w-12 place-items-center rounded-xl bg-blue-50 text-blue-700">
              <Sparkles className="h-6 w-6" />
            </span>
            <div className="text-2xl font-bold text-slate-900">Daftar Gratis</div>
            <div className="mb-4 mt-1 text-sm text-slate-600 sm:text-base">
              Buat akun baru, tanpa kartu kredit.
            </div>
            <div className="mt-auto inline-flex min-h-11 items-center justify-center self-start rounded-xl bg-white px-5 py-2 font-semibold text-blue-700 ring-1 ring-blue-300 group-hover:bg-blue-50 sm:self-auto">
              Mulai Sekarang →
            </div>
          </Link>
        </div>

        <div>
          <p className="mb-3 text-center text-xs font-bold uppercase tracking-widest text-slate-500">
            21 dokumen perangkat ajar &amp; asesmen
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {ALL_OUTPUT_TYPES.map((type) => {
              const Icon = ICONS[type.icon as keyof typeof ICONS] ?? FileText
              return (
                <div
                  key={type.value}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700"
                >
                  <Icon className="h-4 w-4 shrink-0 text-blue-700" />
                  <span className="truncate">{type.label.split(" (")[0]}</span>
                </div>
              )
            })}
          </div>
          <p className="mt-3 text-center text-xs text-slate-500">
            Plus Data Kelas: siswa, daftar nilai, presensi, jurnal mengajar, dan rekap rapor.
          </p>
        </div>

        <p className="text-center text-xs text-slate-500">
          Bisa dibuka di HP • Data tersimpan di Supabase project Anda
        </p>
      </div>
    </main>
  )
}
