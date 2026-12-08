import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

export const dynamic = 'force-dynamic'

const CATEGORIES = [
  'harian',
  'kuis',
  'sts',
  'sas',
  'sumatif',
  'proyek',
  'praktik',
  'sikap',
] as const

const GradeEntrySchema = z.object({
  studentId: z.string().uuid(),
  category: z.enum(CATEGORIES),
  score: z.number().min(0).max(100).nullable().optional(),
  note: z.string().trim().max(300).optional().or(z.literal('')),
})

const UpsertGradesSchema = z.object({
  entries: z.array(GradeEntrySchema).min(1).max(2000),
})

const DeleteGradeSchema = z.object({
  studentId: z.string().uuid(),
  category: z.enum(CATEGORIES),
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
  _req: NextRequest,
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

    const { data, error } = await supabase
      .from('grades')
      .select('*')
      .eq('class_id', id)
      .eq('user_id', user.id)

    if (error) throw error

    return NextResponse.json({ grades: data ?? [] })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Gagal mengambil nilai' },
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
    const { entries } = UpsertGradesSchema.parse(body)

    // Pastikan semua siswa memang milik kelas ini.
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
      category: entry.category,
      score: entry.score ?? null,
      note: entry.note ? entry.note : null,
    }))

    const { data, error } = await supabase
      .from('grades')
      .upsert(rows, { onConflict: 'student_id,category' })
      .select()

    if (error) throw error

    return NextResponse.json({ grades: data ?? [] })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message ?? 'Data tidak valid' },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Gagal menyimpan nilai' },
      { status: 500 }
    )
  }
}

export async function DELETE(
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
    const body = await req.json()
    const { studentId, category } = DeleteGradeSchema.parse(body)

    const { error } = await supabase
      .from('grades')
      .delete()
      .eq('class_id', id)
      .eq('student_id', studentId)
      .eq('category', category)
      .eq('user_id', user.id)

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Data tidak valid' }, { status: 400 })
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Gagal menghapus nilai' },
      { status: 500 }
    )
  }
}
