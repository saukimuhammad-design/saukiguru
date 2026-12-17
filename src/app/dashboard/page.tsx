"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useMutation, useQuery } from "@tanstack/react-query"
import { ArrowRight, BookOpen, Loader2, Plus, Sparkles } from "lucide-react"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { WelcomeBanner } from "@/components/dashboard/welcome-banner"
import { QuickActions } from "@/components/dashboard/quick-actions"
import { StatCards } from "@/components/dashboard/stat-cards"
import { ActivityChart } from "@/components/dashboard/activity-chart"
import { SubjectChart } from "@/components/dashboard/subject-chart"
import { ProfileCard } from "@/components/dashboard/profile-card"
import { RecentLessonsCard } from "@/components/dashboard/recent-lessons"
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
import { createClient } from "@/lib/supabase/client"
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
import type { ClassSummary, DashboardUser, LessonSummary } from "@/components/dashboard/types"

const INITIAL_FORM = {
  subject: "",
  grade: "",
  topic: "",
  curriculum: "merdeka",
  semester: "",
  academicYear: "",
  standard: "",
}

export default function DashboardPage() {
  const router = useRouter()
  const [formData, setFormData] = useState(INITIAL_FORM)
  const [error, setError] = useState("")
  const [search, setSearch] = useState("")
  const [user, setUser] = useState<DashboardUser>({
    name: "Guru",
    email: "",
    initials: "G",
  })

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => {
      const u = data.user
      if (!u) return
      const fullName =
        (u.user_metadata?.full_name as string | undefined) ||
        (u.user_metadata?.name as string | undefined) ||
        u.email?.split("@")[0] ||
        "Guru"
      const name = fullName.trim() || "Guru"
      const initials = name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase())
        .join("") || "G"
      setUser({ name, email: u.email ?? "", initials })
    })
  }, [])

  const lessonsQuery = useQuery<{ lessons: LessonSummary[]; total: number }>({
    queryKey: ["lessons", "dashboard"],
    queryFn: async () => {
      const res = await fetch("/api/lessons?limit=100")
      if (res.status === 401) {
        router.replace("/auth/login?next=/dashboard")
        throw new Error("Sesi berakhir")
      }
      if (!res.ok) {
        const json = await res.json().catch(() => ({}))
        throw new Error(json.error || "Gagal mengambil lesson")
      }
      return res.json() as Promise<{ lessons: LessonSummary[]; total: number }>
    },
  })

  const classesQuery = useQuery<{ classes: ClassSummary[] }>({
    queryKey: ["classes", "dashboard"],
    queryFn: async () => {
      const res = await fetch("/api/classes")
      if (!res.ok) return { classes: [] }
      return res.json() as Promise<{ classes: ClassSummary[] }>
    },
  })

  const createMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const res = await fetch("/api/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json.error || "Gagal membuat lesson")
      return json as { lesson: { id: string } }
    },
    onSuccess: (data: { lesson: { id: string } }) => {
      toast({
        title: "Berhasil",
        description: "Lesson dibuat. Silakan generate dokumen yang Anda butuhkan.",
        variant: "success",
      })
      setFormData(INITIAL_FORM)
      router.push(`/dashboard/lesson/${data.lesson.id}`)
    },
    onError: (err: Error) => {
      const message = friendlyDbError(err.message, "Gagal membuat lesson")
      setError(message)
      toast({ title: "Gagal", description: message, variant: "destructive" })
    },
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!formData.subject || !formData.grade || !formData.topic.trim()) {
      setError("Mata pelajaran, kelas, dan topik wajib diisi")
      return
    }
    createMutation.mutate(formData)
  }

  const lessons = lessonsQuery.data?.lessons ?? []
  const totalLessons = lessonsQuery.data?.total ?? 0
  const classes = classesQuery.data?.classes ?? []

  const filteredLessons = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return lessons.slice(0, 6)
    return lessons
      .filter((l: LessonSummary) =>
        [l.topic, l.subject, l.grade].some((v) => v.toLowerCase().includes(q))
      )
      .slice(0, 6)
  }, [lessons, search])

  const stats = useMemo(() => {
    const totalDocs = lessons.reduce(
      (sum: number, l: LessonSummary) => sum + (l.lesson_outputs?.length ?? 0),
      0
    )
    const totalStudents = classes.reduce((sum: number, c: ClassSummary) => {
      const s = c.students
      const n = Array.isArray(s) ? (s[0]?.count ?? 0) : (s?.count ?? 0)
      return sum + n
    }, 0)
    const now = new Date()
    const thisMonth = now.getMonth()
    const thisYear = now.getFullYear()
    const prev = new Date(thisYear, thisMonth - 1, 1)
    const prevMonth = prev.getMonth()
    const prevYear = prev.getFullYear()
    const inMonth = (d: string, m: number, y: number) => {
      const dt = new Date(d)
      return dt.getMonth() === m && dt.getFullYear() === y
    }
    const lessonsThis = lessons.filter((l: LessonSummary) =>
      inMonth(l.created_at, thisMonth, thisYear)
    ).length
    const lessonsPrev = lessons.filter((l: LessonSummary) =>
      inMonth(l.created_at, prevMonth, prevYear)
    ).length
    const docsThis = lessons.reduce((sum: number, l: LessonSummary) => {
      const outs = l.lesson_outputs ?? []
      return (
        sum +
        outs.filter((o) => inMonth(o.created_at ?? l.created_at, thisMonth, thisYear)).length
      )
    }, 0)
    const docsPrev = lessons.reduce((sum: number, l: LessonSummary) => {
      const outs = l.lesson_outputs ?? []
      return (
        sum +
        outs.filter((o) => inMonth(o.created_at ?? l.created_at, prevMonth, prevYear)).length
      )
    }, 0)
    const pct = (a: number, b: number) => (b === 0 ? null : Math.round(((a - b) / b) * 100))
    return {
      totalLessons,
      totalDocs,
      totalClasses: classes.length,
      totalStudents,
      lessonsDelta: pct(lessonsThis, lessonsPrev),
      docsDelta: pct(docsThis, docsPrev),
    }
  }, [lessons, classes, totalLessons])

  return (
    <DashboardShell
      user={user}
      title="Dashboard Guru"
      subtitle="Kelola bahan ajar, kelas, dan administrasi pembelajaran"
      searchValue={search}
      onSearchChange={setSearch}
      onSearchSubmit={() => {
        if (search.trim()) router.push(`/dashboard/lessons?search=${encodeURIComponent(search.trim())}`)
      }}
    >
      <div className="space-y-5">
        <WelcomeBanner
          name={user.name}
          lessonCount={stats.totalLessons}
          classCount={stats.totalClasses}
          onPrimaryAction={() => document.getElementById("buat-bahan-ajar")?.scrollIntoView({ behavior: "smooth", block: "start" })}
        />

        <QuickActions />

        <StatCards
          totalLessons={stats.totalLessons}
          totalDocs={stats.totalDocs}
          totalClasses={stats.totalClasses}
          totalStudents={stats.totalStudents}
          lessonsDelta={stats.lessonsDelta}
          docsDelta={stats.docsDelta}
        />

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
          <ActivityChart lessons={lessons} />
          <SubjectChart lessons={lessons} />
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.75fr)_minmax(0,1fr)]">
          <div className="space-y-5">
            <Card id="buat-bahan-ajar" className="border-[#E6EBF5] shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <CardHeader className="pb-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <CardTitle as="h2" className="flex items-center gap-2 text-xl text-[#0A2670]">
                      <Sparkles className="h-5 w-5 text-[#0B46C8]" />
                      Buat Bahan Ajar Baru
                    </CardTitle>
                    <CardDescription className="mt-1">
                      Isi detail pembelajaran, lalu generate dokumen perangkat ajar dengan AI.
                    </CardDescription>
                  </div>
                  <div className="inline-flex items-center gap-2 rounded-xl border border-[#E6EBF5] bg-[#F8FAFF] px-4 py-2">
                    <span className="text-2xl font-bold text-[#0A2670]">{totalLessons}</span>
                    <span className="text-[11px] font-bold uppercase tracking-widest text-slate-500">Lesson</span>
                  </div>
                </div>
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
                      <Select value={formData.subject} onValueChange={(v) => setFormData({ ...formData, subject: v })}>
                        <SelectTrigger id="subject"><SelectValue placeholder="Pilih mata pelajaran" /></SelectTrigger>
                        <SelectContent>
                          {SUBJECT_OPTIONS.map((s) => (
                            <SelectItem key={s} value={s}>{s}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="grade">Kelas *</Label>
                      <Select value={formData.grade} onValueChange={(v) => setFormData({ ...formData, grade: v })}>
                        <SelectTrigger id="grade"><SelectValue placeholder="Pilih kelas" /></SelectTrigger>
                        <SelectContent>
                          {GRADE_OPTIONS.map((g) => (
                            <SelectItem key={g} value={g}>{g}</SelectItem>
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
                      <Select value={formData.curriculum} onValueChange={(v) => setFormData({ ...formData, curriculum: v })}>
                        <SelectTrigger id="curriculum"><SelectValue placeholder="Pilih kurikulum" /></SelectTrigger>
                        <SelectContent>
                          {CURRICULUM_OPTIONS.map((c) => (
                            <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="semester">Semester</Label>
                      <Select value={formData.semester || "none"} onValueChange={(v) => setFormData({ ...formData, semester: v === "none" ? "" : v })}>
                        <SelectTrigger id="semester"><SelectValue placeholder="Pilih semester" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">-</SelectItem>
                          {SEMESTER_OPTIONS.map((s) => (
                            <SelectItem key={s} value={s}>{s}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="academicYear">Tahun Ajaran</Label>
                      <Input
                        id="academicYear"
                        placeholder="2026/2027"
                        value={formData.academicYear}
                        onChange={(e) => setFormData({ ...formData, academicYear: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="standard">Capaian Pembelajaran (opsional)</Label>
                    <Textarea
                      id="standard"
                      placeholder="Tempel CP/TP atau deskripsi kompetensi yang ingin dicapai..."
                      rows={3}
                      value={formData.standard}
                      onChange={(e) => setFormData({ ...formData, standard: e.target.value })}
                    />
                  </div>

                  <div className="flex flex-col gap-3 border-t border-[#E6EBF5] pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs text-slate-500">
                      Setelah lesson dibuat, Anda bisa generate {ALL_OUTPUT_TYPES.length} jenis dokumen.
                    </p>
                    <Button type="submit" disabled={createMutation.isPending} className="w-full gap-2 bg-[#0B46C8] hover:bg-[#093aab] sm:w-auto">
                      {createMutation.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Plus className="h-4 w-4" />
                      )}
                      Buat Lesson
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            <Card className="border-[#E6EBF5] shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <CardTitle as="h2" className="text-lg text-[#0A2670]">Lesson Terbaru</CardTitle>
                    <CardDescription>Daftar lesson yang baru Anda buat.</CardDescription>
                  </div>
                  <Link href="/dashboard/lessons" className="inline-flex items-center gap-1 text-sm font-semibold text-[#0B46C8] hover:underline">
                    Lihat semua <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                {lessonsQuery.isLoading ? (
                  <div className="flex items-center justify-center py-10 text-slate-500">
                    <Loader2 className="h-6 w-6 animate-spin" />
                  </div>
                ) : filteredLessons.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#d7deea] bg-[#F8FAFF] px-4 py-10 text-center">
                    <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-blue-50 text-[#0B46C8]">
                      <BookOpen className="h-6 w-6" />
                    </div>
                    <p className="font-semibold text-[#0A2670]">
                      {search ? "Tidak ada lesson yang cocok" : "Belum ada lesson"}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {search ? "Coba kata kunci lain." : "Buat lesson pertama lewat form di atas."}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredLessons.map((lesson: LessonSummary) => (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => router.push(`/dashboard/lesson/${lesson.id}`)}
                        className="flex w-full items-start justify-between gap-3 rounded-xl border border-[#E6EBF5] bg-white px-4 py-3 text-left transition hover:border-[#bfd3ff] hover:bg-[#F8FAFF]"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-[#0A2670]">{lesson.topic}</p>
                          <p className="mt-0.5 truncate text-xs text-slate-500">
                            {lesson.subject} • {lesson.grade}
                            {lesson.curriculum ? ` • ${lesson.curriculum}` : ""}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {(lesson.lesson_outputs ?? []).slice(0, 4).map((o: { id: string; type: string }) => (
                              <span key={o.id} className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-[#0B46C8]">
                                {o.type}
                              </span>
                            ))}
                            {(lesson.lesson_outputs?.length ?? 0) > 4 && (
                              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                                +{(lesson.lesson_outputs?.length ?? 0) - 4}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="shrink-0 text-right">
                          <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                            {lesson.lesson_outputs?.length ?? 0} dokumen
                          </span>
                          <p className="mt-2 text-[11px] text-slate-400">{formatRelativeTime(lesson.created_at)}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-5">
            <ProfileCard user={user} lessonCount={stats.totalLessons} classCount={stats.totalClasses} />
            <RecentLessonsCard lessons={lessons.slice(0, 5)} />
            <div className="rounded-2xl border border-[#E6EBF5] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
              <h3 className="text-sm font-bold text-[#0A2670]">Pengumuman</h3>
              <p className="mt-2 text-sm text-slate-500">Belum ada pengumuman.</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-[#E6EBF5] bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-bold text-[#0A2670]">Cakupan dokumen yang tersedia</p>
              <p className="text-xs text-slate-500">{ALL_OUTPUT_TYPES.length} jenis dokumen bisa di-generate dari satu lesson.</p>
            </div>
            <Link href="/dashboard/lessons" className="inline-flex items-center gap-1 text-sm font-semibold text-[#0B46C8] hover:underline">
              Buka Lesson Saya <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {OUTPUT_GROUPS.flatMap((g) => g.values.slice(0, 3)).slice(0, 10).map((v) => {
              const meta = ALL_OUTPUT_TYPES.find((t) => t.value === v)
              return (
                <span key={v} className="rounded-full border border-[#E6EBF5] bg-[#F8FAFF] px-2.5 py-1 text-[11px] font-medium text-slate-600">
                  {meta?.label.split(" (")[0] ?? v}
                </span>
              )
            })}
            <span className="rounded-full border border-[#E6EBF5] bg-[#F8FAFF] px-2.5 py-1 text-[11px] font-medium text-slate-500">
              +{Math.max(0, ALL_OUTPUT_TYPES.length - 10)} lainnya
            </span>
          </div>
        </div>
      </div>
    </DashboardShell>
  )
}
