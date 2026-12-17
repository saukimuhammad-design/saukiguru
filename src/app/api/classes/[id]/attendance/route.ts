import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

export const dynamic = 'force-dynamic'

const STATUSES = ['hadir', 'sakit', 'izin', 'alpa'] as const

const AttendanceEntrySchema = z.object({
  studentId: z.string().uuid(),
  status: z.enum(STATUSES),
  note: z.string().trim().max(300).optional().or(z.literal('')),
})

const UpsertAttendanceSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  entries: z.array(AttendanceEntrySchema).min(1).max(2000),
})

async function assertClassOwnership(
  supabase: Awaited<ReturnType<typeof createClient>>,
  classId: string,
  userId: string
) {
  const { data, error } = await supabase
    .from('classes')
    .select('id')
    .eq('id', classId)
    .eq('user_id', userId)
    .maybeSingle()
  if (error) throw error
  return !!data
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const owned = await assertClassOwnership(supabase, id, user.id)
    if (!owned) return NextResponse.json({ error: 'Kelas tidak ditemukan' }, { status: 404 })

    const { searchParams } = new URL(req.url)
    const month = searchParams.get('month')
    const from = searchParams.get('from')
    const to = searchParams.get('to')
    const date = searchParams.get('date') || new Date().toISOString().slice(0, 10)

    // Rekap rentang/semester (opsional): ?from=YYYY-MM-DD&to=YYYY-MM-DD
    if (from || to) {
      const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v)
      if (!from || !to || !isDate(from) || !isDate(to)) {
        return NextResponse.json({ error: 'Format rentang tidak valid (from/to YYYY-MM-DD)' }, { status: 400 })
      }
      if (from > to) {
        return NextResponse.json({ error: 'Tanggal awal tidak boleh melebihi tanggal akhir' }, { status: 400 })
      }

      const { data, error } = await supabase
        .from('attendance')
        .select('student_id,status,date')
        .eq('class_id', id)
        .eq('user_id', user.id)
        .gte('date', from)
        .lte('date', to)

      if (error) throw error

      const recap: Record<string, { hadir: number; sakit: number; izin: number; alpa: number; total: number }> = {}
      const dates = new Set<string>()
      for (const row of (data ?? []) as Array<{ student_id: string; status: string; date: string }>) {
        if (row.date) dates.add(row.date)
        const cur = recap[row.student_id] ?? { hadir: 0, sakit: 0, izin: 0, alpa: 0, total: 0 }
        if (row.status === 'hadir' || row.status === 'sakit' || row.status === 'izin' || row.status === 'alpa') {
          cur[row.status] += 1
          cur.total += 1
        }
        recap[row.student_id] = cur
      }

      return NextResponse.json({ from, to, days: dates.size, recap })
    }

    // Rekap bulanan (opsional): ?month=YYYY-MM
    if (month) {
      if (!/^\d{4}-\d{2}$/.test(month)) {
        return NextResponse.json({ error: 'Format bulan tidak valid (YYYY-MM)' }, { status: 400 })
      }
      const start = `${month}-01`
      const [y, m] = month.split('-').map(Number)
      const end = new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10) // last day of month

      const { data, error } = await supabase
        .from('attendance')
        .select('student_id,status,date')
        .eq('class_id', id)
        .eq('user_id', user.id)
        .gte('date', start)
        .lte('date', end)

      if (error) throw error

      const recap: Record<string, { hadir: number; sakit: number; izin: number; alpa: number; total: number }> = {}
      const dates = new Set<string>()
      for (const row of (data ?? []) as Array<{ student_id: string; status: string; date: string }>) {
        if (row.date) dates.add(row.date)
        const cur = recap[row.student_id] ?? { hadir: 0, sakit: 0, izin: 0, alpa: 0, total: 0 }
        if (row.status === 'hadir' || row.status === 'sakit' || row.status === 'izin' || row.status === 'alpa') {
          cur[row.status] += 1
          cur.total += 1
        }
        recap[row.student_id] = cur
      }

      return NextResponse.json({ month, start, end, days: dates.size, recap })
    }

    const { data, error } = await supabase
      .from('attendance')
      .select('*')
      .eq('class_id', id)
      .eq('date', date)
      .eq('user_id', user.id)

    if (error) throw error

    return NextResponse.json({ date, attendance: data ?? [] })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Gagal mengambil presensi' },
      { status: 500 }
    )
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const owned = await assertClassOwnership(supabase, id, user.id)
    if (!owned) return NextResponse.json({ error: 'Kelas tidak ditemukan' }, { status: 404 })

    const body = await req.json()
    const { date, entries } = UpsertAttendanceSchema.parse(body)

    const { data: students, error: studentError } = await supabase
      .from('students')
      .select('id')
      .eq('class_id', id)
      .eq('user_id', user.id)

    if (studentError) throw studentError

    const allowed = new Set((students ?? []).map((s: { id: string }) => s.id))
    const invalid = entries.find((entry) => !allowed.has(entry.studentId))
    if (invalid) {
      return NextResponse.json({ error: 'Siswa tidak ditemukan di kelas ini' }, { status: 400 })
    }

    const rows = entries.map((entry) => ({
      class_id: id,
      student_id: entry.studentId,
      user_id: user.id,
      date,
      status: entry.status,
      note: entry.note ? entry.note : null,
    }))

    const { data, error } = await supabase
      .from('attendance')
      .upsert(rows, { onConflict: 'student_id,date' })
      .select()

    if (error) throw error

    return NextResponse.json({ attendance: data ?? [] })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message ?? 'Data tidak valid' },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Gagal menyimpan presensi' },
      { status: 500 }
    )
  }
}
