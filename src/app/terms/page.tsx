import Link from "next/link"
import type { Metadata } from "next"
import { ArrowLeft, BookOpen } from "lucide-react"

export const metadata: Metadata = { title: "Syarat & Ketentuan - GuruApp" }

export default function TermsPage() {
  return (
    <main className="mx-auto min-h-[100dvh] max-w-3xl px-4 py-10">
      <Link
        href="/auth/signup"
        className="mb-6 inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali
      </Link>
      <div className="panel p-6 sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-blue-700">
            <BookOpen className="h-6 w-6" />
          </span>
          <h1 className="text-2xl font-bold text-slate-900">Syarat & Ketentuan</h1>
        </div>
        <div className="space-y-4 text-sm leading-relaxed text-slate-600">
          <p>
            Dengan menggunakan GuruApp, Anda setuju untuk menggunakan layanan ini secara wajar
            untuk keperluan pendidikan.
          </p>
          <p>
            Hasil generate AI bersifat bantuan dan <strong>wajib ditinjau</strong> sebelum
            digunakan. Anda bertanggung jawab atas konten yang Anda gunakan di kelas.
          </p>
          <p>
            Akun bersifat pribadi. Jangan membagikan kredensial login kepada pihak lain. Kami
            dapat menangguhkan akun yang terbukti menyalahgunakan layanan.
          </p>
          <p>
            Layanan dapat berubah atau dihentikan sewaktu-waktu. Data disimpan pada project
            Supabase yang Anda konfigurasi sendiri.
          </p>
        </div>
      </div>
    </main>
  )
}
