"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  ArrowRight,
  GraduationCap,
  Loader2,
  Plus,
  Trash2,
  Users,
  X,
} from "lucide-react"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { useDashboardUser } from "@/components/dashboard/use-dashboard-user"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "@/hooks/use-toast"
import {
  GRADE_OPTIONS,
  SEMESTER_OPTIONS,
  SUBJECT_OPTIONS,
  formatRelativeTime,
  friendlyDbError,
} from "@/lib/utils"

type ClassRow = {
  id: string
  name: string
  grade: string
  subject: string | null
  semester: string | null
  academic_year: string | null
  homeroom: string | null
  school_name: string | null
  student_count: number
  created_at: string
}

const EMPTY_FORM = {
  name: "",
  grade: "",
  subject: "",
  semester: "Ganjil",
  academicYear: "2025/2026",
  homeroom: "",
}

export default function ClassesPage() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const user = useDashboardUser()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [error, setError] = useState("")

  const classesQuery = useQuery<{ classes: ClassRow[]; total: number }>({
    queryKey: ["classes"],
    queryFn: async () => {
      const res = await fetch("/api/classes")
      if (res.status === 401) {
        router.replace("/auth/login?next=/dashboard/classes")
        throw new Error("Sesi berakhir")
      }
      if (!res.ok) {
        const json = await res.json().catch(() => ({}))
        throw new Error(friendlyDbError(json.error || "Gagal mengambil data kelas"))
      }
      return res.json() as Promise<{ classes: ClassRow[]; total: number }>
    },
  })

  const createMutation = useMutation({
    mutationFn: async (data: typeof form) => {
      const res = await fetch("/api/classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(friendlyDbError(json.error || "Gagal membuat kelas"))
      return json as { class: { id: string } }
    },
    onSuccess: (data: { class: { id: string } }) => {
      toast({ title: "Berhasil", description: "Kelas berhasil dibuat.", variant: "success" })
      queryClient.invalidateQueries({ queryKey: ["classes"] })
      setForm(EMPTY_FORM)
      setShowForm(false)
      router.push(`/dashboard/classes/${data.class.id}`)
    },
    onError: (err: Error) =>
      toast({ title: "Gagal", description: err.message, variant: "destructive" }),
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/classes/${id}`, { method: "DELETE" })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(friendlyDbError(json.error || "Gagal menghapus kelas"))
    },
    onSuccess: () => {
      toast({ title: "Dihapus", description: "Kelas berhasil dihapus.", variant: "success" })
      queryClient.invalidateQueries({ queryKey: ["classes"] })
    },
    onError: (err: Error) =>
      toast({ title: "Gagal menghapus", description: err.message, variant: "destructive" }),
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!form.name.trim() || !form.grade) {
      setError("Nama kelas dan jenjang wajib diisi.")
      return
    }
    createMutation.mutate(form)
  }

  const classes = classesQuery.data?.classes ?? []

  return (
    <DashboardShell
      user={user}
      title="Data Kelas"
      subtitle={classesQuery.data ? `${classesQuery.data.total} kelas terdaftar` : "Kelola kelas, siswa, nilai, presensi, dan jurnal mengajar."}
    >
      <div className="mx-auto w-full max-w-[1400px] space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-[#0B46C8]">Manajemen kelas</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#0A2670] sm:text-3xl">Data Kelas Saya</h1>
            <p className="mt-1 text-sm text-slate-600">Kelola kelas, siswa, nilai, presensi, dan jurnal mengajar.</p>
          </div>
          <Button onClick={() => setShowForm((v) => !v)} className="gap-2 bg-[#0B46C8] hover:bg-[#093aab]">
            {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {showForm ? "Tutup" : "Tambah Kelas"}
          </Button>
        </div>

        {showForm && (
          <Card>
            <CardHeader>
              <CardTitle as="h2" className="text-lg">Kelas Baru</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
                    {error}
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="className">Nama Kelas *</Label>
                    <Input
                      id="className"
                      placeholder="Contoh: X IPA 1"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="classGrade">Jenjang / Kelas *</Label>
                    <Select
                      value={form.grade}
                      onValueChange={(v) => setForm({ ...form, grade: v })}
                    >
                      <SelectTrigger id="classGrade">
                        <SelectValue placeholder="Pilih jenjang" />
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

                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="space-y-2">
                    <Label htmlFor="classSubject">Mata Pelajaran</Label>
                    <Select
                      value={form.subject}
                      onValueChange={(v) => setForm({ ...form, subject: v })}
                    >
                      <SelectTrigger id="classSubject">
                        <SelectValue placeholder="Pilih mapel" />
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
                    <Label htmlFor="classSemester">Semester</Label>
                    <Select
                      value={form.semester}
                      onValueChange={(v) => setForm({ ...form, semester: v })}
                    >
                      <SelectTrigger id="classSemester">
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
                      value={form.academicYear}
                      onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="homeroom">Wali Kelas (opsional)</Label>
                  <Input
                    id="homeroom"
                    placeholder="Nama wali kelas"
                    value={form.homeroom}
                    onChange={(e) => setForm({ ...form, homeroom: e.target.value })}
                  />
                </div>

                <Button type="submit" disabled={createMutation.isPending} className="gap-2">
                  {createMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                  Simpan Kelas
                </Button>
              </form>
            </CardContent>
          </Card>
        )}

        {classesQuery.isLoading ? (
          <div className="flex items-center justify-center py-20 text-slate-500">
            <Loader2 className="h-7 w-7 animate-spin" />
          </div>
        ) : classesQuery.isError ? (
          <div className="panel p-8 text-center">
            <p className="mb-3 text-sm text-red-700">
              {classesQuery.error instanceof Error
                ? classesQuery.error.message
                : "Gagal mengambil data"}
            </p>
            <Button variant="outline" onClick={() => classesQuery.refetch()}>
              Coba lagi
            </Button>
          </div>
        ) : classes.length === 0 ? (
          <div className="panel p-10 text-center">
            <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-blue-50 text-blue-700">
              <GraduationCap className="h-7 w-7" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">Belum ada kelas</h2>
            <p className="mx-auto mt-1 max-w-sm text-sm text-slate-600">
              Tambahkan kelas pertama untuk mengelola siswa, daftar nilai, presensi, dan jurnal
              mengajar.
            </p>
            <Button onClick={() => setShowForm(true)} className="mt-4 gap-2">
              <Plus className="h-4 w-4" />
              Tambah Kelas Pertama
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {classes.map((kelas: ClassRow) => (
              <div
                key={kelas.id}
                className="panel flex flex-col p-5 transition hover:border-blue-300"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate text-lg font-bold text-slate-900">{kelas.name}</h2>
                    <p className="mt-0.5 text-sm text-slate-600">
                      {kelas.grade}
                      {kelas.subject ? ` • ${kelas.subject}` : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Hapus kelas "${kelas.name}"? Semua data siswa, nilai, presensi, dan jurnal ikut terhapus.`)) {
                        deleteMutation.mutate(kelas.id)
                      }
                    }}
                    disabled={deleteMutation.isPending}
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    aria-label={`Hapus ${kelas.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                    <Users className="h-3 w-3" />
                    {kelas.student_count} siswa
                  </span>
                  {kelas.semester && (
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                      {kelas.semester}
                    </span>
                  )}
                  {kelas.academic_year && (
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                      {kelas.academic_year}
                    </span>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <span className="text-xs text-slate-500">
                    Dibuat {formatRelativeTime(kelas.created_at)}
                  </span>
                  <Link
                    href={`/dashboard/classes/${kelas.id}`}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 hover:underline"
                  >
                    Kelola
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
