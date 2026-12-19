"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  ArrowLeft,
  BarChart3,
  CalendarCheck,
  ClipboardList,
  Copy,
  GraduationCap,
  Loader2,
  Plus,
  Printer,
  Save,
  Search,
  Trash2,
  Users,
  X,
} from "lucide-react"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { PrintLetterhead } from "@/components/dashboard/print-letterhead"
import { PrintSignature } from "@/components/dashboard/print-signature"
import { useDashboardUser } from "@/components/dashboard/use-dashboard-user"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/hooks/use-toast"
import {
  ATTENDANCE_STATUSES,
  GRADE_CATEGORIES,
  averageScore,
  cn,
  formatDate,
  predicateFromScore,
} from "@/lib/utils"
import type { ClassDetail, StudentRow } from "./page"

type TabValue = "siswa" | "nilai" | "presensi" | "jurnal" | "rapor"

const TABS = [
  { value: "siswa", label: "Siswa", icon: Users },
  { value: "nilai", label: "Daftar Nilai", icon: BarChart3 },
  { value: "presensi", label: "Presensi", icon: CalendarCheck },
  { value: "jurnal", label: "Jurnal Mengajar", icon: ClipboardList },
  { value: "rapor", label: "Rekap Rapor", icon: GraduationCap },
] as const

export function ClassWorkspace({ classData }: { classData: ClassDetail }) {
  const user = useDashboardUser()
  const [tab, setTab] = useState<TabValue>("siswa")

  return (
    <DashboardShell
      user={user}
      title={classData.name}
      subtitle={[classData.grade, classData.subject, classData.semester, classData.academic_year].filter(Boolean).join(" • ") || "Workspace kelas"}
    >
      <div className="mx-auto w-full max-w-[1400px] space-y-5 print:max-w-none print:space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Link
            href="/dashboard/classes"
            className="inline-flex items-center gap-2 rounded-xl border border-[#E6EBF5] bg-white px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Data Kelas
          </Link>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#0B46C8]">
              <Users className="h-3.5 w-3.5" />
              {classData.students.length} siswa
            </span>
            {(tab === "rapor" || tab === "presensi") && (
              <Button type="button" variant="outline" onClick={() => window.print()} className="gap-2">
                <Printer className="h-4 w-4" />
                Cetak
              </Button>
            )}
          </div>
        </div>
        <div className="mb-4 flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1 print:hidden">
          {TABS.map((item) => {
            const Icon = item.icon
            const active = tab === item.value
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setTab(item.value)}
                className={cn(
                  "inline-flex min-h-10 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-sm font-semibold transition",
                  active
                    ? "bg-blue-700 text-white"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            )
          })}
        </div>

        {tab === "siswa" && <StudentsTab classData={classData} />}
        {tab === "nilai" && <GradesTab classData={classData} />}
        {tab === "presensi" && <AttendanceTab classData={classData} />}
        {tab === "jurnal" && <JournalsTab classData={classData} />}
        {tab === "rapor" && <ReportTab classData={classData} />}
      </div>
    </DashboardShell>
  )
}

function useInvalidateClass(classId: string) {
  const queryClient = useQueryClient()
  return () => {
    queryClient.invalidateQueries({ queryKey: ["class", classId] })
    queryClient.invalidateQueries({ queryKey: ["classes"] })
  }
}

/* ------------------------------------------------------------------ */
/* Siswa                                                              */
/* ------------------------------------------------------------------ */

function StudentsTab({ classData }: { classData: ClassDetail }) {
  const invalidate = useInvalidateClass(classData.id)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: "", nisn: "", gender: "L" as "L" | "P" })
  const [search, setSearch] = useState("")

  const addMutation = useMutation({
    mutationFn: async (data: typeof form) => {
      const res = await fetch(`/api/classes/${classData.id}/students`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json.error || "Gagal menambah siswa")
      return json
    },
    onSuccess: () => {
      toast({ title: "Berhasil", description: "Siswa ditambahkan.", variant: "success" })
      setForm({ name: "", nisn: "", gender: "L" })
      invalidate()
    },
    onError: (err: Error) =>
      toast({ title: "Gagal", description: err.message, variant: "destructive" }),
  })

  const deleteMutation = useMutation({
    mutationFn: async (studentId: string) => {
      const res = await fetch(
        `/api/classes/${classData.id}/students?studentId=${studentId}`,
        { method: "DELETE" }
      )
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json.error || "Gagal menghapus siswa")
      return json
    },
    onSuccess: () => {
      toast({ title: "Dihapus", description: "Siswa dihapus.", variant: "success" })
      invalidate()
    },
    onError: (err: Error) =>
      toast({ title: "Gagal menghapus", description: err.message, variant: "destructive" }),
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name.trim()) return
    addMutation.mutate(form)
  }

  const filtered = classData.students.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase().trim())
  )

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama siswa..."
            className="pl-10"
          />
        </div>
        <Button onClick={() => setShowForm((v) => !v)} className="gap-2">
          {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {showForm ? "Tutup" : "Tambah Siswa"}
        </Button>
      </div>

      {showForm && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Siswa Baru</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid gap-3 sm:grid-cols-[1fr_160px_120px_auto] sm:items-end">
              <div className="space-y-1.5">
                <Label htmlFor="studentName">Nama Lengkap *</Label>
                <Input
                  id="studentName"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Nama siswa"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="studentNisn">NISN</Label>
                <Input
                  id="studentNisn"
                  value={form.nisn}
                  onChange={(e) => setForm({ ...form, nisn: e.target.value })}
                  placeholder="Opsional"
                />
              </div>
              <div className="space-y-1.5">
                <Label>L/P</Label>
                <select
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value as "L" | "P" })}
                  className="admin-input"
                >
                  <option value="L">Laki-laki</option>
                  <option value="P">Perempuan</option>
                </select>
              </div>
              <Button type="submit" disabled={addMutation.isPending} className="gap-2">
                {addMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                Simpan
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th className="w-12">No</th>
                  <th>Nama Siswa</th>
                  <th>NISN</th>
                  <th className="w-20">L/P</th>
                  <th className="w-20 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-sm text-slate-500">
                      {classData.students.length === 0
                        ? "Belum ada siswa. Tambahkan siswa pertama."
                        : "Tidak ada siswa yang cocok."}
                    </td>
                  </tr>
                ) : (
                  filtered.map((student: StudentRow, i: number) => (
                    <tr key={student.id}>
                      <td className="text-slate-500">{i + 1}</td>
                      <td className="font-medium text-slate-800">{student.name}</td>
                      <td className="text-slate-600">{student.nisn || "-"}</td>
                      <td className="text-slate-600">{student.gender || "-"}</td>
                      <td className="text-right">
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Hapus siswa "${student.name}"? Nilai dan presensinya ikut terhapus.`)) {
                              deleteMutation.mutate(student.id)
                            }
                          }}
                          className="grid h-8 w-8 place-items-center rounded-lg text-red-600 transition hover:bg-red-50"
                          aria-label={`Hapus ${student.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Nilai                                                              */
/* ------------------------------------------------------------------ */

type GradeRow = {
  id: string
  student_id: string
  category: string
  score: number | string | null
}

function cellKey(studentId: string, category: string) {
  return `${studentId}:${category}`
}

function GradesTab({ classData }: { classData: ClassDetail }) {
  const queryClient = useQueryClient()
  const [values, setValues] = useState<Record<string, string>>({})
  const [error, setError] = useState("")
  const [filter, setFilter] = useState("")

  const gradesQuery = useQuery<{ grades: GradeRow[] }>({
    queryKey: ["grades", classData.id],
    queryFn: async () => {
      const res = await fetch(`/api/classes/${classData.id}/grades`)
      if (!res.ok) {
        const json = await res.json().catch(() => ({}))
        throw new Error(json.error || "Gagal mengambil nilai")
      }
      return res.json() as Promise<{ grades: GradeRow[] }>
    },
  })

  useEffect(() => {
    if (!gradesQuery.data) return
    const map: Record<string, string> = {}
    for (const grade of gradesQuery.data.grades) {
      map[cellKey(grade.student_id, grade.category)] =
        grade.score === null || grade.score === undefined ? "" : String(grade.score)
    }
    setValues(map)
  }, [gradesQuery.data])

  const saveMutation = useMutation({
    mutationFn: async () => {
      const entries: Array<{ studentId: string; category: string; score: number | null }> = []
      for (const student of classData.students) {
        for (const category of GRADE_CATEGORIES) {
          const raw = (values[cellKey(student.id, category.value)] ?? "").trim()
          let score: number | null = null
          if (raw !== "") {
            const parsed = Number(raw)
            if (Number.isNaN(parsed) || parsed < 0 || parsed > 100) {
              throw new Error(`Nilai ${student.name} (${category.label}) harus 0-100.`)
            }
            score = parsed
          }
          entries.push({ studentId: student.id, category: category.value, score })
        }
      }
      if (entries.length === 0) throw new Error("Belum ada siswa untuk dinilai.")

      const res = await fetch(`/api/classes/${classData.id}/grades`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ entries }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json.error || "Gagal menyimpan nilai")
      return json
    },
    onSuccess: () => {
      setError("")
      toast({ title: "Tersimpan", description: "Daftar nilai berhasil disimpan.", variant: "success" })
      queryClient.invalidateQueries({ queryKey: ["grades", classData.id] })
      queryClient.invalidateQueries({ queryKey: ["report", classData.id] })
    },
    onError: (err: Error) => setError(err.message),
  })

  if (classData.students.length === 0) {
    return <EmptyStudents />
  }

  const visibleStudents = useMemo(() => {
    const needle = filter.trim().toLowerCase()
    if (!needle) return classData.students
    return classData.students.filter((s) => s.name.toLowerCase().includes(needle))
  }, [classData.students, filter])

  const stats = useMemo(() => {
    let filled = 0
    let total = 0
    const avgs: number[] = []
    for (const student of classData.students) {
      const rowScores = GRADE_CATEGORIES.map((c) => {
        const raw = (values[cellKey(student.id, c.value)] ?? "").trim()
        return raw === "" ? null : Number(raw)
      })
      for (const s of rowScores) {
        total += 1
        if (s !== null && !Number.isNaN(s)) filled += 1
      }
      const avg = averageScore(rowScores)
      if (avg !== null) avgs.push(avg)
    }
    const classAvg = avgs.length ? Math.round((avgs.reduce((a, b) => a + b, 0) / avgs.length) * 100) / 100 : null
    return { filled, total, gradedStudents: avgs.length, classAvg }
  }, [classData.students, values])

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Daftar Nilai</h2>
          <p className="text-xs text-slate-500">
            Isi nilai 0-100 per kategori. Kosongkan bila belum dinilai.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Cari siswa..." className="w-full pl-9 sm:w-[200px]" />
          </div>
          <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} className="gap-2">
            {saveMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Simpan Nilai
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="rounded-xl border border-[#E6EBF5] bg-white px-3 py-2">
          <div className="text-xl font-bold text-[#0A2670]">{stats.gradedStudents}/{classData.students.length}</div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Siswa Dinilai</div>
        </div>
        <div className="rounded-xl border border-[#E6EBF5] bg-white px-3 py-2">
          <div className="text-xl font-bold text-[#0A2670]">{stats.classAvg ?? "-"}</div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Rata-rata Kelas</div>
        </div>
        <div className="rounded-xl border border-[#E6EBF5] bg-white px-3 py-2">
          <div className="text-xl font-bold text-[#0A2670]">{stats.filled}</div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Nilai Terisi</div>
        </div>
        <div className="rounded-xl border border-[#E6EBF5] bg-white px-3 py-2">
          <div className="text-xl font-bold text-[#0A2670]">{Math.max(stats.total - stats.filled, 0)}</div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Masih Kosong</div>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th className="w-12">No</th>
                  <th className="min-w-[160px]">Nama Siswa</th>
                  {GRADE_CATEGORIES.map((c) => (
                    <th key={c.value} className="text-center">
                      {c.label.replace("Nilai ", "").replace("Asesmen ", "")}
                    </th>
                  ))}
                  <th className="text-center">Rata-rata</th>
                </tr>
              </thead>
              <tbody>
                {visibleStudents.length === 0 ? (
                  <tr>
                    <td colSpan={2 + GRADE_CATEGORIES.length + 1} className="py-8 text-center text-sm text-slate-500">
                      Tidak ada siswa yang cocok dengan pencarian.
                    </td>
                  </tr>
                ) : (
                  visibleStudents.map((student) => {
                    const i = classData.students.findIndex((s) => s.id === student.id)
                    const rowScores = GRADE_CATEGORIES.map((c) => {
                      const raw = (values[cellKey(student.id, c.value)] ?? "").trim()
                      return raw === "" ? null : Number(raw)
                    })
                    const avg = averageScore(rowScores)
                    return (
                      <tr key={student.id}>
                        <td className="text-slate-500">{i + 1}</td>
                        <td className="font-medium text-slate-800">{student.name}</td>
                        {GRADE_CATEGORIES.map((c) => (
                          <td key={c.value} className="text-center">
                            <input
                              type="number"
                              min={0}
                              max={100}
                              inputMode="decimal"
                              value={values[cellKey(student.id, c.value)] ?? ""}
                              onChange={(e) =>
                                setValues((prev) => ({
                                  ...prev,
                                  [cellKey(student.id, c.value)]: e.target.value,
                                }))
                              }
                              className="h-9 w-16 rounded-lg border border-slate-300 px-1 text-center text-sm text-slate-800 focus:border-blue-600 focus:outline-none"
                            />
                          </td>
                        ))}
                        <td className="text-center font-semibold text-slate-800">
                          {avg === null ? "-" : avg}
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Presensi                                                           */
/* ------------------------------------------------------------------ */

type AttendanceRow = {
  id: string
  student_id: string
  status: "hadir" | "sakit" | "izin" | "alpa"
  note: string | null
}

function todayString() {
  const now = new Date()
  const offset = now.getTimezoneOffset()
  return new Date(now.getTime() - offset * 60 * 1000).toISOString().slice(0, 10)
}

function defaultAttendanceRange(classData: ClassDetail) {
  const now = new Date()
  const year = now.getFullYear()
  const sem = (classData.semester || "").toLowerCase()
  const ay = classData.academic_year || ""
  const match = ay.match(/(\d{4})\s*\/\s*(\d{4})/)
  const startYear = match ? Number(match[1]) : year
  const endYear = match ? Number(match[2]) : year + 1
  if (sem.includes("ganjil")) {
    return { from: `${startYear}-07-01`, to: `${startYear}-12-31` }
  }
  if (sem.includes("genap")) {
    return { from: `${endYear}-01-01`, to: `${endYear}-06-30` }
  }
  // fallback: current month
  const m = String(now.getMonth() + 1).padStart(2, "0")
  const last = new Date(Date.UTC(year, now.getMonth() + 1, 0)).toISOString().slice(0, 10)
  return { from: `${year}-${m}-01`, to: last }
}

function AttendanceTab({ classData }: { classData: ClassDetail }) {
  const queryClient = useQueryClient()
  const [date, setDate] = useState(todayString())
  const [statuses, setStatuses] = useState<Record<string, string>>({})
  const initialRange = useMemo(() => defaultAttendanceRange(classData), [classData.semester, classData.academic_year])
  const [rangeFrom, setRangeFrom] = useState(initialRange.from)
  const [rangeTo, setRangeTo] = useState(initialRange.to)

  useEffect(() => {
    setRangeFrom(initialRange.from)
    setRangeTo(initialRange.to)
  }, [initialRange.from, initialRange.to])

  const month = date.slice(0, 7)

  const attendanceQuery = useQuery<{ date: string; attendance: AttendanceRow[] }>({
    queryKey: ["attendance", classData.id, date],
    queryFn: async () => {
      const res = await fetch(`/api/classes/${classData.id}/attendance?date=${date}`)
      if (!res.ok) {
        const json = await res.json().catch(() => ({}))
        throw new Error(json.error || "Gagal mengambil presensi")
      }
      return res.json() as Promise<{ date: string; attendance: AttendanceRow[] }>
    },
  })

  const monthlyRecapQuery = useQuery<{
    month: string
    days: number
    recap: Record<string, { hadir: number; sakit: number; izin: number; alpa: number; total: number }>
  }>({
    queryKey: ["attendance-recap", classData.id, month],
    queryFn: async () => {
      const res = await fetch(`/api/classes/${classData.id}/attendance?month=${month}`)
      if (!res.ok) {
        const json = await res.json().catch(() => ({}))
        throw new Error(json.error || "Gagal mengambil rekap presensi bulanan")
      }
      return res.json() as Promise<{
        month: string
        days: number
        recap: Record<string, { hadir: number; sakit: number; izin: number; alpa: number; total: number }>
      }>
    },
  })

  const rangeRecapQuery = useQuery<{
    from: string
    to: string
    days: number
    recap: Record<string, { hadir: number; sakit: number; izin: number; alpa: number; total: number }>
  }>({
    queryKey: ["attendance-recap-range", classData.id, rangeFrom, rangeTo],
    enabled: Boolean(rangeFrom && rangeTo && rangeFrom <= rangeTo),
    queryFn: async () => {
      const res = await fetch(`/api/classes/${classData.id}/attendance?from=${rangeFrom}&to=${rangeTo}`)
      if (!res.ok) {
        const json = await res.json().catch(() => ({}))
        throw new Error(json.error || "Gagal mengambil rekap presensi periode")
      }
      return res.json() as Promise<{
        from: string
        to: string
        days: number
        recap: Record<string, { hadir: number; sakit: number; izin: number; alpa: number; total: number }>
      }>
    },
  })

  // Bangun ulang status setiap tanggal berganti. Menyertakan `date` pada
  // dependensi penting: data dari React Query bisa memakai referensi cache
  // yang sama saat kembali ke tanggal lama, sehingga tanpa `date` presensi
  // tersimpan akan tampil sebagai "hadir" dan menimpa data asli saat disimpan.
  useEffect(() => {
    const next: Record<string, string> = {}
    for (const row of attendanceQuery.data?.attendance ?? []) {
      next[row.student_id] = row.status
    }
    setStatuses(next)
  }, [attendanceQuery.data, date])

  const saveMutation = useMutation({
    mutationFn: async () => {
      const entries = classData.students.map((student) => ({
        studentId: student.id,
        status: statuses[student.id] ?? "hadir",
      }))
      if (entries.length === 0) throw new Error("Belum ada siswa.")
      const res = await fetch(`/api/classes/${classData.id}/attendance`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date, entries }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json.error || "Gagal menyimpan presensi")
      return json
    },
    onSuccess: () => {
      toast({ title: "Tersimpan", description: "Presensi berhasil disimpan.", variant: "success" })
      queryClient.invalidateQueries({ queryKey: ["attendance", classData.id, date] })
      queryClient.invalidateQueries({ queryKey: ["attendance-recap", classData.id, month] })
      queryClient.invalidateQueries({ queryKey: ["attendance-recap-range", classData.id] })
    },
    onError: (err: Error) =>
      toast({ title: "Gagal", description: err.message, variant: "destructive" }),
  })

  if (classData.students.length === 0) {
    return <EmptyStudents />
  }

  const counts = ATTENDANCE_STATUSES.map((status) => ({
    ...status,
    count: classData.students.filter(
      (s) => (statuses[s.id] ?? "hadir") === status.value
    ).length,
  }))
  const savedCount = attendanceQuery.data?.attendance?.length ?? 0
  const hasSavedData = savedCount > 0

  const setAll = (status: string) => {
    setStatuses((prev) => {
      const next = { ...prev }
      for (const s of classData.students) next[s.id] = status
      return next
    })
  }

  return (
    <div className="space-y-4">
      <PrintLetterhead
        title={`Rekap Presensi • ${month}`}
        className={classData.name}
        schoolNameFallback={classData.school_name}
        academicYearFallback={classData.academic_year}
        teacherNameFallback={classData.homeroom}
      />
      <div className="flex flex-wrap items-end justify-between gap-3 print:hidden">
        <div className="space-y-1.5">
          <Label htmlFor="attendanceDate">Tanggal Presensi</Label>
          <div className="flex flex-wrap items-center gap-2">
            <Input
              id="attendanceDate"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-auto"
            />
            <span className={cn(
              "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold",
              hasSavedData ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
            )}>
              {attendanceQuery.isLoading ? "Memuat..." : hasSavedData ? `Tersimpan (${savedCount} siswa)` : "Belum ada data tanggal ini"}
            </span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" onClick={() => setAll("hadir")} className="gap-2">
            Hadir Semua
          </Button>
          <Button onClick={() => saveMutation.mutate()} disabled={saveMutation.isPending} className="gap-2">
            {saveMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Simpan Presensi
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 print:hidden">
        {counts.map((status) => (
          <div key={status.value} className={cn("rounded-xl border px-3 py-2 text-center", status.color)}>
            <div className="text-xl font-bold">{status.count}</div>
            <div className="text-[11px] font-semibold uppercase tracking-wide">{status.label}</div>
          </div>
        ))}
      </div>

      <Card className="print:hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th className="w-12">No</th>
                  <th className="min-w-[160px]">Nama Siswa</th>
                  <th>Status Kehadiran</th>
                </tr>
              </thead>
              <tbody>
                {classData.students.map((student, i) => {
                  const current = statuses[student.id] ?? "hadir"
                  return (
                    <tr key={student.id}>
                      <td className="text-slate-500">{i + 1}</td>
                      <td className="font-medium text-slate-800">{student.name}</td>
                      <td>
                        <div className="flex flex-wrap gap-1.5">
                          {ATTENDANCE_STATUSES.map((status) => (
                            <button
                              key={status.value}
                              type="button"
                              onClick={() =>
                                setStatuses((prev) => ({ ...prev, [student.id]: status.value }))
                              }
                              className={cn(
                                "h-9 min-w-[72px] rounded-lg border px-2 text-xs font-semibold transition",
                                current === status.value
                                  ? status.color
                                  : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                              )}
                            >
                              {status.label}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card className="print:shadow-none">
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle as="h3" className="text-base text-[#0A2670]">Rekap Bulanan</CardTitle>
              <p className="mt-1 text-xs text-slate-500">
                Ringkasan bulan {month}{monthlyRecapQuery.data?.days ? ` • ${monthlyRecapQuery.data.days} hari tercatat` : ""}.
              </p>
            </div>
            {monthlyRecapQuery.isFetching && <span className="text-xs text-slate-500 print:hidden">Memperbarui...</span>}
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {monthlyRecapQuery.isError ? (
            <div className="px-4 py-4 text-sm text-red-700">
              {monthlyRecapQuery.error instanceof Error ? monthlyRecapQuery.error.message : "Gagal memuat rekap bulanan."}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th className="w-12">No</th>
                    <th className="min-w-[160px]">Nama Siswa</th>
                    <th className="text-center">Hadir</th>
                    <th className="text-center">Sakit</th>
                    <th className="text-center">Izin</th>
                    <th className="text-center">Alpa</th>
                    <th className="text-center">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {classData.students.map((student, i) => {
                    const r = monthlyRecapQuery.data?.recap?.[student.id]
                    return (
                      <tr key={student.id}>
                        <td className="text-slate-500">{i + 1}</td>
                        <td className="font-medium text-slate-800">{student.name}</td>
                        <td className="text-center">{r?.hadir ?? 0}</td>
                        <td className="text-center">{r?.sakit ?? 0}</td>
                        <td className="text-center">{r?.izin ?? 0}</td>
                        <td className="text-center">{r?.alpa ?? 0}</td>
                        <td className="text-center font-semibold">{r?.total ?? 0}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="print:shadow-none">
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <CardTitle as="h3" className="text-base text-[#0A2670]">Rekap Periode / Semester</CardTitle>
              <p className="mt-1 text-xs text-slate-500">
                Rentang tanggal fleksibel untuk rekap semester atau periode tertentu.
                {rangeRecapQuery.data?.days ? ` • ${rangeRecapQuery.data.days} hari tercatat` : ""}
              </p>
            </div>
            <div className="flex flex-wrap items-end gap-2 print:hidden">
              <div className="space-y-1">
                <Label htmlFor="rangeFrom" className="text-[11px]">Dari</Label>
                <Input id="rangeFrom" type="date" value={rangeFrom} onChange={(e) => setRangeFrom(e.target.value)} className="h-9 w-auto" />
              </div>
              <div className="space-y-1">
                <Label htmlFor="rangeTo" className="text-[11px]">Sampai</Label>
                <Input id="rangeTo" type="date" value={rangeTo} onChange={(e) => setRangeTo(e.target.value)} className="h-9 w-auto" />
              </div>
              {rangeRecapQuery.isFetching && <span className="pb-2 text-xs text-slate-500">Memperbarui...</span>}
            </div>
          </div>
          <p className="hidden text-[10px] text-slate-600 print:block">Periode: {rangeFrom} s/d {rangeTo}</p>
        </CardHeader>
        <CardContent className="p-0">
          {rangeFrom > rangeTo ? (
            <div className="px-4 py-4 text-sm text-amber-700">Tanggal awal tidak boleh melebihi tanggal akhir.</div>
          ) : rangeRecapQuery.isError ? (
            <div className="px-4 py-4 text-sm text-red-700">
              {rangeRecapQuery.error instanceof Error ? rangeRecapQuery.error.message : "Gagal memuat rekap periode."}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th className="w-12">No</th>
                    <th className="min-w-[160px]">Nama Siswa</th>
                    <th className="text-center">Hadir</th>
                    <th className="text-center">Sakit</th>
                    <th className="text-center">Izin</th>
                    <th className="text-center">Alpa</th>
                    <th className="text-center">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {classData.students.map((student, i) => {
                    const r = rangeRecapQuery.data?.recap?.[student.id]
                    return (
                      <tr key={student.id}>
                        <td className="text-slate-500">{i + 1}</td>
                        <td className="font-medium text-slate-800">{student.name}</td>
                        <td className="text-center">{r?.hadir ?? 0}</td>
                        <td className="text-center">{r?.sakit ?? 0}</td>
                        <td className="text-center">{r?.izin ?? 0}</td>
                        <td className="text-center">{r?.alpa ?? 0}</td>
                        <td className="text-center font-semibold">{r?.total ?? 0}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <p className="text-xs text-slate-500 print:hidden">
        Pilih tanggal, atur status per siswa, lalu klik <span className="font-medium">Simpan Presensi</span>. Rekap bulanan dan rekap periode dihitung otomatis dari data presensi yang tersimpan.
      </p>
      <PrintSignature teacherNameFallback={classData.homeroom} />
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Jurnal                                                             */
/* ------------------------------------------------------------------ */

type JournalRow = {
  id: string
  date: string
  topic: string
  activity: string | null
  notes: string | null
  follow_up: string | null
}

function JournalsTab({ classData }: { classData: ClassDetail }) {
  const queryClient = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [q, setQ] = useState("")
  const [monthFilter, setMonthFilter] = useState("")
  const [form, setForm] = useState({
    date: todayString(),
    topic: "",
    activity: "",
    notes: "",
    followUp: "",
  })

  const journalsQuery = useQuery<{ journals: JournalRow[] }>({
    queryKey: ["journals", classData.id],
    queryFn: async () => {
      const res = await fetch(`/api/classes/${classData.id}/journals`)
      if (!res.ok) {
        const json = await res.json().catch(() => ({}))
        throw new Error(json.error || "Gagal mengambil jurnal")
      }
      return res.json() as Promise<{ journals: JournalRow[] }>
    },
  })

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["journals", classData.id] })
  }

  const addMutation = useMutation({
    mutationFn: async (data: typeof form) => {
      const res = await fetch(`/api/classes/${classData.id}/journals`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json.error || "Gagal menambah jurnal")
      return json
    },
    onSuccess: () => {
      toast({ title: "Berhasil", description: "Jurnal ditambahkan.", variant: "success" })
      setForm({ date: todayString(), topic: "", activity: "", notes: "", followUp: "" })
      setShowForm(false)
      invalidate()
    },
    onError: (err: Error) =>
      toast({ title: "Gagal", description: err.message, variant: "destructive" }),
  })

  const deleteMutation = useMutation({
    mutationFn: async (journalId: string) => {
      const res = await fetch(
        `/api/classes/${classData.id}/journals?journalId=${journalId}`,
        { method: "DELETE" }
      )
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json.error || "Gagal menghapus jurnal")
      return json
    },
    onSuccess: () => {
      toast({ title: "Dihapus", description: "Jurnal dihapus.", variant: "success" })
      invalidate()
    },
    onError: (err: Error) =>
      toast({ title: "Gagal menghapus", description: err.message, variant: "destructive" }),
  })

  const journals: JournalRow[] = journalsQuery.data?.journals ?? []
  const availableMonths = useMemo(() => {
    const set = new Set<string>()
    for (const j of journals) if (j.date) set.add(j.date.slice(0, 7))
    return Array.from(set).sort((a, b) => b.localeCompare(a))
  }, [journals])

  const filteredJournals = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return journals.filter((j) => {
      if (monthFilter && !j.date.startsWith(monthFilter)) return false
      if (!needle) return true
      return [j.topic, j.activity, j.notes, j.follow_up, j.date].some((v) => (v ?? "").toLowerCase().includes(needle))
    })
  }, [journals, q, monthFilter])

  const thisMonth = todayString().slice(0, 7)
  const thisMonthCount = journals.filter((j) => j.date?.startsWith(thisMonth)).length

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Jurnal Mengajar</h2>
          <p className="text-xs text-slate-500">Catatan kegiatan pembelajaran harian.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari topik/catatan..." className="w-full pl-9 sm:w-[220px]" />
          </div>
          <select
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            className="h-10 rounded-xl border border-[#CFD9EA] bg-white px-3 text-sm text-slate-700"
            aria-label="Filter bulan jurnal"
          >
            <option value="">Semua bulan</option>
            {availableMonths.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
          <Button onClick={() => setShowForm((v) => !v)} className="gap-2">
            {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {showForm ? "Tutup" : "Tambah Jurnal"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <div className="rounded-xl border border-[#E6EBF5] bg-white px-3 py-2">
          <div className="text-xl font-bold text-[#0A2670]">{journals.length}</div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Total Jurnal</div>
        </div>
        <div className="rounded-xl border border-[#E6EBF5] bg-white px-3 py-2">
          <div className="text-xl font-bold text-[#0A2670]">{thisMonthCount}</div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Bulan Ini</div>
        </div>
        <div className="rounded-xl border border-[#E6EBF5] bg-white px-3 py-2">
          <div className="text-xl font-bold text-[#0A2670]">{filteredJournals.length}</div>
          <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">Ditampilkan</div>
        </div>
      </div>

      {showForm && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Jurnal Baru</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (!form.topic.trim()) return
                addMutation.mutate(form)
              }}
              className="space-y-3"
            >
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="journalDate">Tanggal</Label>
                  <Input
                    id="journalDate"
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="journalTopic">Topik / Materi *</Label>
                  <Input
                    id="journalTopic"
                    value={form.topic}
                    onChange={(e) => setForm({ ...form, topic: e.target.value })}
                    placeholder="Contoh: Pecahan senilai"
                    required
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="journalActivity">Kegiatan Pembelajaran</Label>
                <Textarea
                  id="journalActivity"
                  value={form.activity}
                  onChange={(e) => setForm({ ...form, activity: e.target.value })}
                  rows={2}
                  placeholder="Apa yang dilakukan di kelas"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="journalNotes">Catatan</Label>
                  <Textarea
                    id="journalNotes"
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    rows={2}
                    placeholder="Kendala, siswa yang perlu perhatian, dsb."
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="journalFollowUp">Tindak Lanjut</Label>
                  <Textarea
                    id="journalFollowUp"
                    value={form.followUp}
                    onChange={(e) => setForm({ ...form, followUp: e.target.value })}
                    rows={2}
                    placeholder="Rencana perbaikan / pengayaan"
                  />
                </div>
              </div>
              <Button type="submit" disabled={addMutation.isPending} className="gap-2">
                {addMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                Simpan Jurnal
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {journalsQuery.isLoading ? (
        <div className="flex items-center justify-center py-12 text-slate-500">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : journals.length === 0 ? (
        <div className="panel p-10 text-center text-sm text-slate-500">
          Belum ada jurnal mengajar.
        </div>
      ) : filteredJournals.length === 0 ? (
        <div className="panel p-10 text-center text-sm text-slate-500">
          Tidak ada jurnal yang cocok dengan pencarian.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredJournals.map((journal: JournalRow) => (
            <div key={journal.id} className="panel p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-slate-900">{journal.topic}</h3>
                    <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-semibold text-blue-700">
                      {formatDate(journal.date)}
                    </span>
                  </div>
                  {journal.activity && (
                    <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">
                      {journal.activity}
                    </p>
                  )}
                  <div className="mt-2 grid gap-2 text-xs text-slate-500 sm:grid-cols-2">
                    {journal.notes && (
                      <p className="whitespace-pre-wrap">
                        <span className="font-semibold text-slate-600">Catatan: </span>
                        {journal.notes}
                      </p>
                    )}
                    {journal.follow_up && (
                      <p className="whitespace-pre-wrap">
                        <span className="font-semibold text-slate-600">Tindak lanjut: </span>
                        {journal.follow_up}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm("Hapus jurnal ini?")) deleteMutation.mutate(journal.id)
                  }}
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-red-600 transition hover:bg-red-50"
                  aria-label="Hapus jurnal"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Rekap Rapor                                                        */
/* ------------------------------------------------------------------ */

type ReportRow = {
  studentId: string
  name: string
  nisn: string | null
  gender: string | null
  scores: Record<string, number | null>
  average: number | null
  predicate: string
  description: string
}

type ReportResponse = {
  report: ReportRow[]
  categories: string[]
  summary: {
    studentCount: number
    gradedCount: number
    classAverage: number | null
    highest: number | null
    lowest: number | null
  }
}

const CATEGORY_LABEL: Map<string, string> = new Map(
  GRADE_CATEGORIES.map(
    (c) =>
      [c.value, c.label.replace("Nilai ", "").replace("Asesmen ", "")] as [string, string]
  )
)

function ReportTab({ classData }: { classData: ClassDetail }) {
  const reportQuery = useQuery<ReportResponse>({
    queryKey: ["report", classData.id],
    queryFn: async () => {
      const res = await fetch(`/api/classes/${classData.id}/report`)
      if (!res.ok) {
        const json = await res.json().catch(() => ({}))
        throw new Error(json.error || "Gagal menyusun rekap rapor")
      }
      return res.json() as Promise<ReportResponse>
    },
  })

  const copyCsv = () => {
    const data = reportQuery.data
    if (!data) return
    const header = ["No", "Nama", "NISN", ...data.categories.map((c: string) => CATEGORY_LABEL.get(c) ?? c), "Rata-rata", "Predikat", "Deskripsi"]
    const lines = [header.join("\t")]
    data.report.forEach((row: ReportRow, i: number) => {
      lines.push(
        [
          i + 1,
          row.name,
          row.nisn ?? "",
          ...data.categories.map((c: string) => (row.scores[c] ?? "") as string | number),
          row.average ?? "",
          row.predicate,
          row.description,
        ].join("\t")
      )
    })
    navigator.clipboard
      .writeText(lines.join("\n"))
      .then(() => toast({ title: "Disalin", description: "Rekap rapor disalin ke clipboard.", variant: "success" }))
      .catch(() => toast({ title: "Gagal menyalin", variant: "destructive" }))
  }

  if (reportQuery.isLoading) {
    return (
      <div className="flex items-center justify-center py-12 text-slate-500">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    )
  }

  if (reportQuery.isError || !reportQuery.data) {
    return (
      <div className="panel p-8 text-center text-sm text-red-700">
        {reportQuery.error instanceof Error
          ? reportQuery.error.message
          : "Gagal menyusun rekap rapor"}
      </div>
    )
  }

  const { report, categories, summary } = reportQuery.data

  if (report.length === 0) {
    return <EmptyStudents />
  }

  return (
    <div className="space-y-4">
      <PrintLetterhead
        className={classData.name}
        schoolNameFallback={classData.school_name}
        academicYearFallback={classData.academic_year}
        teacherNameFallback={classData.homeroom}
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Rekap Nilai Rapor</h2>
          <p className="text-xs text-slate-500">
            Dihitung otomatis dari daftar nilai kelas.
          </p>
          <p className="mt-1 text-[11px] text-slate-400 print:text-slate-600">
            {classData.name}{classData.subject ? ` • ${classData.subject}` : ""}{classData.semester ? ` • ${classData.semester}` : ""}{classData.academic_year ? ` • ${classData.academic_year}` : ""}
          </p>
        </div>
        <Button variant="outline" onClick={copyCsv} className="gap-2 print:hidden">
          <Copy className="h-4 w-4" />
          Salin Rekap
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <SummaryCard label="Siswa" value={String(summary.studentCount)} />
        <SummaryCard label="Rata-rata Kelas" value={summary.classAverage ?? "-"} />
        <SummaryCard label="Tertinggi" value={summary.highest ?? "-"} />
        <SummaryCard label="Terendah" value={summary.lowest ?? "-"} />
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th className="w-12">No</th>
                  <th className="min-w-[150px]">Nama Siswa</th>
                  {categories.map((c: string) => (
                    <th key={c} className="text-center">
                      {CATEGORY_LABEL.get(c) ?? c}
                    </th>
                  ))}
                  <th className="text-center">Rata-rata</th>
                  <th className="text-center">Predikat</th>
                  <th className="min-w-[220px]">Deskripsi</th>
                </tr>
              </thead>
              <tbody>
                {report.map((row: ReportRow, i: number) => (
                  <tr key={row.studentId}>
                    <td className="text-slate-500">{i + 1}</td>
                    <td className="font-medium text-slate-800">{row.name}</td>
                    {categories.map((c: string) => (
                      <td key={c} className="text-center text-slate-600">
                        {row.scores[c] ?? "-"}
                      </td>
                    ))}
                    <td className="text-center font-semibold text-slate-900">
                      {row.average ?? "-"}
                    </td>
                    <td className="text-center">
                      <span
                        className={cn(
                          "inline-flex min-w-8 justify-center rounded-full px-2 py-0.5 text-xs font-bold",
                          row.predicate === "A" && "bg-emerald-50 text-emerald-700",
                          row.predicate === "B" && "bg-blue-50 text-blue-700",
                          row.predicate === "C" && "bg-amber-50 text-amber-700",
                          row.predicate === "D" && "bg-red-50 text-red-700",
                          row.predicate === "-" && "bg-slate-100 text-slate-500"
                        )}
                      >
                        {row.predicate}
                      </span>
                    </td>
                    <td className="text-slate-600">{row.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <p className="text-xs text-slate-500">
        Predikat: A ≥ 90, B ≥ 80, C ≥ 70, D &lt; 70. Deskripsi dapat disesuaikan saat menulis rapor.
      </p>
      <PrintSignature teacherNameFallback={classData.homeroom} />
    </div>
  )
}

function SummaryCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="panel px-3 py-2 text-center">
      <div className="text-xl font-bold text-slate-900">{value}</div>
      <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">{label}</div>
    </div>
  )
}

function EmptyStudents() {
  return (
    <div className="panel p-10 text-center">
      <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-blue-50 text-blue-700">
        <Users className="h-7 w-7" />
      </div>
      <h2 className="text-lg font-bold text-slate-900">Belum ada siswa</h2>
      <p className="mx-auto mt-1 max-w-sm text-sm text-slate-600">
        Tambahkan siswa terlebih dahulu di tab Siswa sebelum mengisi nilai, presensi, atau rapor.
      </p>
    </div>
  )
}
