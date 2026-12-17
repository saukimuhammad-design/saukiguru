"use client"

import { Suspense, useState } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  ArrowRight,
  FileText,
  Loader2,
  Plus,
  Search,
  Trash2,
} from "lucide-react"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { useDashboardUser } from "@/components/dashboard/use-dashboard-user"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast } from "@/hooks/use-toast"
import { ALL_OUTPUT_TYPES, formatRelativeTime } from "@/lib/utils"

type LessonRow = {
  id: string
  subject: string
  grade: string
  topic: string
  curriculum: string | null
  created_at: string
  lesson_outputs: { id: string; type: string; version: number }[]
}

const TYPE_LABEL = new Map<string, string>(
  ALL_OUTPUT_TYPES.map((t) => [t.value as string, t.label.split(" (")[0]])
)

function LessonsPageContent() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const searchParams = useSearchParams()
  const user = useDashboardUser()
  const qParam = searchParams.get("search") ?? ""
  const [searchInput, setSearchInput] = useState(qParam)
  const [search, setSearch] = useState(qParam)
  const [prevQ, setPrevQ] = useState(qParam)

  if (qParam !== prevQ) {
    setPrevQ(qParam)
    setSearchInput(qParam)
    setSearch(qParam)
  }

  const lessonsQuery = useQuery<{ lessons: LessonRow[]; total: number }>({
    queryKey: ["lessons", "all", search],
    queryFn: async () => {
      const params = new URLSearchParams({ limit: "100" })
      if (search) params.set("search", search)
      const res = await fetch(`/api/lessons?${params.toString()}`)
      if (res.status === 401) {
        router.replace("/auth/login?next=/dashboard/lessons")
        throw new Error("Sesi berakhir")
      }
      if (!res.ok) {
        const json = await res.json().catch(() => ({}))
        throw new Error(json.error || "Gagal mengambil lesson")
      }
      return res.json() as Promise<{ lessons: LessonRow[]; total: number }>
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/lessons/${id}`, { method: "DELETE" })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json.error || "Gagal menghapus lesson")
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lessons"] })
      toast({ title: "Dihapus", description: "Lesson berhasil dihapus.", variant: "success" })
    },
    onError: (err: Error) =>
      toast({ title: "Gagal menghapus", description: err.message, variant: "destructive" }),
  })

  const handleDelete = (lesson: LessonRow) => {
    if (window.confirm(`Hapus lesson "${lesson.topic}"? Semua output ikut terhapus.`)) {
      deleteMutation.mutate(lesson.id)
    }
  }

  const lessons = lessonsQuery.data?.lessons ?? []

  return (
    <DashboardShell
      user={user}
      title="Lesson Saya"
      subtitle={lessonsQuery.data ? `${lessonsQuery.data.total} lesson tersimpan` : "Daftar lesson yang pernah Anda buat."}
      searchValue={searchInput}
      onSearchChange={(v) => setSearchInput(v)}
      onSearchSubmit={() => setSearch(searchInput.trim())}
    >
      <div className="mx-auto w-full max-w-[1400px] space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-[#0B46C8]">Bank lesson</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#0A2670] sm:text-3xl">
              Lesson Saya
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Kelola lesson dan dokumen ajar yang sudah Anda buat.
            </p>
          </div>
          <Link href="/dashboard">
            <Button className="gap-2 bg-[#0B46C8] hover:bg-[#093aab]">
              <Plus className="h-4 w-4" />
              Buat Lesson Baru
            </Button>
          </Link>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            setSearch(searchInput.trim())
          }}
          className="flex gap-2 md:hidden"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Cari topik atau mata pelajaran..."
              className="bg-white pl-9"
            />
          </div>
          <Button type="submit" variant="outline" className="bg-white">
            Cari
          </Button>
          {search && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setSearchInput("")
                setSearch("")
              }}
            >
              Reset
            </Button>
          )}
        </form>
        {search && (
          <div className="hidden items-center gap-2 md:flex">
            <span className="text-sm text-slate-600">
              Filter: <span className="font-semibold text-[#0A2670]">&quot;{search}&quot;</span>
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setSearchInput("")
                setSearch("")
              }}
            >
              Reset
            </Button>
          </div>
        )}

        {lessonsQuery.isLoading ? (
          <div className="flex items-center justify-center py-20 text-slate-500">
            <Loader2 className="h-7 w-7 animate-spin" />
          </div>
        ) : lessonsQuery.isError ? (
          <div className="panel p-8 text-center">
            <p className="mb-3 text-sm text-red-700">
              {lessonsQuery.error instanceof Error
                ? lessonsQuery.error.message
                : "Gagal mengambil data"}
            </p>
            <Button variant="outline" onClick={() => lessonsQuery.refetch()}>
              Coba lagi
            </Button>
          </div>
        ) : lessons.length === 0 ? (
          <div className="panel p-10 text-center">
            <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-blue-50 text-blue-700">
              <FileText className="h-7 w-7" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">
              {search ? "Tidak ada hasil" : "Belum ada lesson"}
            </h2>
            <p className="mx-auto mt-1 max-w-sm text-sm text-slate-600">
              {search
                ? `Tidak ditemukan lesson dengan kata kunci "${search}".`
                : "Buat lesson pertama, lalu generate RPP atau modul ajar dari data yang Anda isi."}
            </p>
            {!search && (
              <Link href="/dashboard" className="mt-4 inline-block">
                <Button className="gap-2 bg-[#0B46C8] hover:bg-[#093aab]">
                  <Plus className="h-4 w-4" />
                  Buat Lesson Pertama
                </Button>
              </Link>
            )}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {lessons.map((lesson: LessonRow) => (
              <div key={lesson.id} className="panel flex flex-col p-5 transition hover:border-blue-300">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate text-lg font-bold text-slate-900">{lesson.topic}</h2>
                    <p className="mt-0.5 text-sm text-slate-600">
                      {lesson.subject} • {lesson.grade}
                      {lesson.curriculum ? ` • ${lesson.curriculum.toUpperCase()}` : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(lesson)}
                    disabled={deleteMutation.isPending}
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    aria-label={`Hapus ${lesson.topic}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {lesson.lesson_outputs.length === 0 ? (
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-500">
                      Belum ada output
                    </span>
                  ) : (
                    Array.from(new Set(lesson.lesson_outputs.map((o) => o.type)))
                      .sort()
                      .map((type) => (
                        <span
                          key={type}
                          className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700"
                        >
                          {TYPE_LABEL.get(type) ?? type}
                        </span>
                      ))
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-xs text-slate-500">
                    Dibuat {formatRelativeTime(lesson.created_at)}
                  </span>
                  <Link
                    href={`/dashboard/lesson/${lesson.id}`}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:underline"
                  >
                    Buka
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  )
}

export default function LessonsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F8FAFF] text-slate-500">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      }
    >
      <LessonsPageContent />
    </Suspense>
  )
}
