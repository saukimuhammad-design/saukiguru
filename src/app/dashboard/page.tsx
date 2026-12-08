"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useMutation, useQuery } from "@tanstack/react-query"
import { ArrowRight, BookOpen, Loader2, Plus, Sparkles } from "lucide-react"
import { AppHeader } from "@/components/app-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "@/hooks/use-toast"
import {
  ALL_OUTPUT_TYPES,
  CURRICULUM_OPTIONS,
  GRADE_OPTIONS,
  OUTPUT_GROUPS,
  SEMESTER_OPTIONS,
  SUBJECT_OPTIONS,
  formatRelativeTime,
  friendlyDbError,
} from "@/lib/utils"

type LessonRow = {
  id: string
  subject: string
  grade: string
  topic: string
  created_at: string
  lesson_outputs: { id: string; type: string; version: number }[]
}

const EMPTY_FORM = {
  subject: "",
  grade: "",
  topic: "",
  curriculum: "merdeka",
  semester: "Ganjil",
  academicYear: "2025/2026",
  standard: "",
}

export default function DashboardPage() {
  const router = useRouter()
  const [formData, setFormData] = useState(EMPTY_FORM)
  const [error, setError] = useState("")

  const recentQuery = useQuery<{ lessons: LessonRow[]; total: number }>({
    queryKey: ["lessons", "recent"],
    queryFn: async () => {
      const res = await fetch("/api/lessons?limit=5")
      if (res.status === 401) {
        router.replace("/auth/login?next=/dashboard")
        throw new Error("Sesi berakhir")
      }
      if (!res.ok) throw new Error("Gagal mengambil lesson")
      return res.json() as Promise<{ lessons: LessonRow[]; total: number }>
    },
  })

  const createLessonMutation = useMutation<
    { lesson: { id: string } },
    Error,
    typeof formData
  >({
    mutationFn: async (data: typeof formData) => {
      const res = await fetch("/api/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Gagal membuat lesson")
      return json as { lesson: { id: string } }
    },
    onSuccess: (data: { lesson: { id: string } }) => {
      toast({ title: "Berhasil", description: "Lesson dibuat. RPP siap digenerate." })
      router.push(`/dashboard/lesson/${data.lesson.id}`)
      router.refresh()
    },
    onError: (err: Error) =>
      toast({
        title: "Gagal",
        description: friendlyDbError(err.message, "Gagal membuat lesson"),
        variant: "destructive",
      }),
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!formData.subject || !formData.grade || !formData.topic.trim()) {
      setError("Mata pelajaran, kelas, dan topik wajib diisi.")
      return
    }
    createLessonMutation.mutate(formData)
  }

  const lessons = recentQuery.data?.lessons ?? []
  const total = recentQuery.data?.total ?? 0

  return (
    <div className="min-h-screen bg-slate-50">
      <AppHeader />

      <main className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:py-8">
        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-blue-700">Dashboard</p>
              <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
                Buat bahan ajar baru
              </h1>
              <p className="mt-1 text-sm text-slate-600">
                Isi detail pembelajaran, lalu generate dokumen perangkat ajar & asesmen dengan AI.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2 text-center">
                <div className="text-2xl font-bold text-slate-900">{total}</div>
                <div className="text-[11px] font-bold uppercase tracking-widest text-slate-500">
                  Lesson
                </div>
              </div>
              <Link href="/dashboard/lessons">
                <Button variant="outline" className="gap-2">
                  Lesson Saya
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <Card>
            <CardHeader>
              <CardTitle as="h2" className="flex items-center gap-2 text-xl">
                <Sparkles className="h-5 w-5 text-blue-700" />
                Detail Pembelajaran
              </CardTitle>
              <CardDescription>Semua kolom bertanda * wajib diisi.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-5">
                {error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
                    {error}
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="subject">Mata Pelajaran *</Label>
                    <Select
                      value={formData.subject}
                      onValueChange={(v) => setFormData({ ...formData, subject: v })}
                    >
                      <SelectTrigger id="subject">
                        <SelectValue placeholder="Pilih mata pelajaran" />
                      </SelectTrigger>
                      <SelectContent>
                        {SUBJECT_OPTIONS.map((s) => (
                          <SelectItem key={s} value={s}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="grade">Kelas *</Label>
                    <Select
                      value={formData.grade}
                      onValueChange={(v) => setFormData({ ...formData, grade: v })}
                    >
                      <SelectTrigger id="grade">
                        <SelectValue placeholder="Pilih kelas" />
                      </SelectTrigger>
                      <SelectContent>
                        {GRADE_OPTIONS.map((g) => (
                          <SelectItem key={g} value={g}>
                            {g}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="topic">Topik Pembelajaran *</Label>
                  <Input
                    id="topic"
                    placeholder="Contoh: Pecahan, Fotosintesis, Teks Negosiasi"
                    value={formData.topic}
                    onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                    required
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="curriculum">Kurikulum</Label>
                    <Select
                      value={formData.curriculum}
                      onValueChange={(v) => setFormData({ ...formData, curriculum: v })}
                    >
                      <SelectTrigger id="curriculum">
                        <SelectValue placeholder="Pilih kurikulum" />
                      </SelectTrigger>
                      <SelectContent>
                        {CURRICULUM_OPTIONS.map((c) => (
                          <SelectItem key={c.value} value={c.value}>
                            {c.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="semester">Semester</Label>
                    <Select
                      value={formData.semester}
                      onValueChange={(v) => setFormData({ ...formData, semester: v })}
                    >
                      <SelectTrigger id="semester">
                        <SelectValue placeholder="Pilih semester" />
                      </SelectTrigger>
                      <SelectContent>
                        {SEMESTER_OPTIONS.map((s) => (
                          <SelectItem key={s} value={s}>
                            {s}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="academicYear">Tahun Ajaran</Label>
                    <Input
                      id="academicYear"
                      placeholder="2025/2026"
                      value={formData.academicYear}
                      onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="standard">Capaian Pembelajaran (opsional)</Label>
                  <Textarea
                    id="standard"
                    placeholder="Salin CP dari dokumen kurikulum, atau biarkan kosong untuk dibuat otomatis"
                    value={formData.standard}
                    onChange={(e) => setFormData({ ...formData, standard: e.target.value })}
                    rows={4}
                  />
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="w-full gap-2"
                  disabled={createLessonMutation.isPending}
                >
                  {createLessonMutation.isPending ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" />
                      Membuat...
                    </>
                  ) : (
                    <>
                      <Plus className="h-5 w-5" />
                      Buat Lesson
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle as="h2" className="text-base">Dokumen yang Bisa Dibuat</CardTitle>
                <CardDescription>21 dokumen dari satu input yang sama.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                {OUTPUT_GROUPS.map((group) => (
                  <div key={group.title}>
                    <div className="mb-1 flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-widest text-slate-500">
                        {group.title}
                      </span>
                      <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700">
                        {group.values.length}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {group.values.map((value) => {
                        const meta = ALL_OUTPUT_TYPES.find((t) => t.value === value)
                        return (
                          <span
                            key={value}
                            className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-600"
                          >
                            {meta?.label.split(" (")[0] ?? value}
                          </span>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
                <CardTitle as="h2" className="text-base">Lesson Terbaru</CardTitle>
                <Link
                  href="/dashboard/lessons"
                  className="text-xs font-semibold text-blue-700 hover:underline"
                >
                  Lihat semua
                </Link>
              </CardHeader>
              <CardContent className="space-y-2">
                {recentQuery.isLoading ? (
                  <div className="flex items-center justify-center py-6 text-slate-500">
                    <Loader2 className="h-5 w-5 animate-spin" />
                  </div>
                ) : lessons.length === 0 ? (
                  <p className="py-4 text-center text-sm text-slate-500">
                    Belum ada lesson. Buat yang pertama.
                  </p>
                ) : (
                  lessons.map((lesson: LessonRow) => (
                    <Link
                      key={lesson.id}
                      href={`/dashboard/lesson/${lesson.id}`}
                      className="block rounded-xl border border-slate-200 p-3 transition hover:border-blue-300 hover:bg-blue-50/40"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold text-slate-900">
                          {lesson.topic}
                        </span>
                        <span className="shrink-0 rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700">
                          {lesson.lesson_outputs.length} output
                        </span>
                      </div>
                      <p className="mt-1 truncate text-xs text-slate-500">
                        {lesson.subject} • {lesson.grade} • {formatRelativeTime(lesson.created_at)}
                      </p>
                    </Link>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        <p className="flex items-center justify-center gap-1 text-center text-xs text-slate-500">
          <BookOpen className="h-3.5 w-3.5" />
          Hasil AI wajib ditinjau sebelum digunakan di kelas.
        </p>
      </main>
    </div>
  )
}
