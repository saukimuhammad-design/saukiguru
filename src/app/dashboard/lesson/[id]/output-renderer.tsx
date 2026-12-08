"use client"

import { useEffect, useState } from "react"
import {
  Edit3,
  Eye,
  Loader2,
  RefreshCw,
  Save,
  Sparkles,
  Wand2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { ALL_OUTPUT_TYPES, OUTPUT_DESCRIPTIONS, formatRelativeTime } from "@/lib/utils"
import { RenderedContent } from "./rendered-content"
import type { LessonOutput, OutputType } from "./page"

interface OutputRendererProps {
  outputType: OutputType
  output: LessonOutput | undefined
  onGenerate: () => void
  isGenerating: boolean
  onSave: (content: unknown) => void
  isSaving: boolean
  generateError?: string | null
}

/**
 * Menampilkan kesalahan dari API (mis. AI key salah, model tidak ditemukan)
 * di dalam toast + dalam kotak merah di bagian bawah kartu.
 */

/**
 * Kotak pesan error dengan teks jelas (bukan hanya ikon/ blok kosong).
 */
function ErrorBanner({ message }: { message: string }) {
  return (
    <div
      role="alert"
      aria-live="assertive"
      className="mx-6 mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
    >
      <span className="mt-0.5 shrink-0 text-red-600" aria-hidden="true">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4"
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="12" x2="12" y1="8" y2="12" />
          <line x1="12" x2="12.01" y1="16" y2="16" />
        </svg>
      </span>
      <p className="min-w-0 flex-1 leading-relaxed">{message}</p>
    </div>
  )
}

export function OutputRenderer({
  outputType,
  output,
  onGenerate,
  isGenerating,
  onSave,
  isSaving,
  generateError,
}: OutputRendererProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState("")
  const [error, setError] = useState("")

  const outputTypeInfo = ALL_OUTPUT_TYPES.find((t) => t.value === outputType)

  // Pesan error dari hasil generate paling akhir (mis. model sibuk / API key
  // salah). Ditampilkan sebagai teks, bukan hanya di toast, supaya tidak hilang.
  const generateMessage = generateError?.trim() || ""
  const hasError = Boolean(generateMessage) || Boolean(error)

  useEffect(() => {
    setIsEditing(false)
    setDraft("")
    setError("")
  }, [output?.id, outputType, generateMessage])

  if (!output) {
    const description =
      OUTPUT_DESCRIPTIONS[outputType] ??
      "Buat dokumen ini secara otomatis sesuai data lesson."

    return (
      <div className="panel overflow-hidden">
        <div className="relative px-6 py-14 text-center sm:px-10">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-blue-50/70 to-transparent" />
          <div className="relative mx-auto mb-5 grid h-16 w-16 place-items-center rounded-2xl border border-blue-100 bg-white text-blue-700 shadow-sm">
            <Wand2 className="h-7 w-7" />
          </div>
          <p className="relative text-[11px] font-bold uppercase tracking-widest text-blue-700/70">
            Dokumen AI
          </p>
          <h3 className="relative mt-1 text-xl font-bold tracking-tight text-slate-900">
            {outputTypeInfo?.label ?? "Dokumen"}
          </h3>
          <p className="relative mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-500">
            {description}
          </p>
          <div className="relative mt-6">
            <Button
              onClick={onGenerate}
              disabled={isGenerating}
              size="lg"
              className="w-full gap-2 sm:w-auto"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sedang membuat...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Buat dengan AI
                </>
              )}
            </Button>
            <p className="mt-3 text-xs text-slate-400">
              {isGenerating
                ? "Sedang menghubungi layanan AI. Beberapa model sedang padat, proses bisa memakan waktu 20–60 detik."
                : "Hasil bisa diedit dan di-generate ulang kapan saja."}
            </p>
          </div>
        </div>
        {hasError && <ErrorBanner message={generateMessage || error!} />}
      </div>
    )
  }

  const handleStartEdit = () => {
    setDraft(JSON.stringify(output.content, null, 2))
    setError("")
    setIsEditing(true)
  }

  const handleSave = () => {
    try {
      const parsed = JSON.parse(draft)
      setError("")
      onSave(parsed)
      setIsEditing(false)
    } catch {
      setError("JSON tidak valid. Periksa tanda kurung dan koma.")
    }
  }

  return (
    <div className="space-y-3">
      <div className="panel flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Versi {output.version}
          </span>
          <span className="hidden text-slate-300 sm:inline">•</span>
          <span>Diperbarui {formatRelativeTime(output.created_at)}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {isEditing ? (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsEditing(false)}
                className="gap-1.5 text-slate-600"
              >
                <Eye className="h-4 w-4" />
                Lihat dokumen
              </Button>
              <Button size="sm" onClick={handleSave} disabled={isSaving} className="gap-1.5">
                {isSaving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Simpan
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleStartEdit}
                className="gap-1.5 text-slate-600"
              >
                <Edit3 className="h-4 w-4" />
                Edit JSON
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={onGenerate}
                disabled={isGenerating}
                className="gap-1.5"
              >
                {isGenerating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
                {isGenerating ? "Membuat..." : "Buat ulang"}
              </Button>
            </>
          )}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {hasError && <ErrorBanner message={generateMessage || error!} />}

      {isEditing ? (
        <div className="panel overflow-hidden">
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/80 px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-slate-900">Editor JSON</p>
              <p className="text-xs text-slate-500">
                Ubah isi dokumen secara langsung, lalu simpan.
              </p>
            </div>
            <span className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-mono text-slate-500">
              JSON
            </span>
          </div>
          <div className="p-3 sm:p-4">
            <Textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className="min-h-[420px] font-mono text-[13px] leading-relaxed"
              spellCheck={false}
              placeholder="Edit JSON di sini..."
            />
          </div>
        </div>
      ) : (
        <RenderedContent content={output.content} outputType={outputType} />
      )}
    </div>
  )
}