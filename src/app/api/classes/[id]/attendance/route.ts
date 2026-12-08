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
    const date = searchParams.get('date') || new Date().toISOString().slice(0, 10)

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
