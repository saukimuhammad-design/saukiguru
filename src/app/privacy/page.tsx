import Link from "next/link"
import type { Metadata } from "next"
import { ArrowLeft, Shield } from "lucide-react"

export const metadata: Metadata = { title: "Kebijakan Privasi - GuruApp" }

export default function PrivacyPage() {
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
            <Shield className="h-6 w-6" />
          </span>
          <h1 className="text-2xl font-bold text-slate-900">Kebijakan Privasi</h1>
        </div>
        <div className="space-y-4 text-sm leading-relaxed text-slate-600">
          <p>
            Kami menyimpan data akun (email dan nama) serta bahan ajar yang Anda buat di database
            Supabase yang Anda gunakan.
          </p>
          <p>
            Konten yang Anda masukkan dapat dikirim ke penyedia AI (OpenAI atau endpoint
            kompatibel yang Anda konfigurasi) untuk menghasilkan bahan ajar. Kebijakan penyedia
            tersebut berlaku untuk pemrosesan tersebut.
          </p>
          <p>
            Kami tidak menjual data Anda. Anda dapat menghapus lesson kapan saja dari dashboard.
            Untuk menghapus akun, hubungi administrator layanan.
          </p>
          <p>
            Jangan memasukkan data pribadi siswa yang sensitif ke dalam kolom topik atau catatan.
          </p>
        </div>
      </div>
    </main>
  )
}
