import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

export const dynamic = 'force-dynamic'

const StudentSchema = z.object({
  name: z.string().trim().min(1).max(120),
  nisn: z.string().trim().max(30).optional().or(z.literal('')),
  gender: z.enum(['L', 'P']).default('L'),
})

const UpdateStudentSchema = StudentSchema.partial().extend({
  id: z.string().uuid(),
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
      .from('students')
      .select('*')
      .eq('class_id', id)
      .eq('user_id', user.id)
      .order('name', { ascending: true })

    if (error) throw error

    return NextResponse.json({ students: data ?? [] })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Gagal mengambil siswa' },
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
    const data = StudentSchema.parse(body)

    const { data: student, error } = await supabase
      .from('students')
      .insert({
        class_id: id,
        user_id: user.id,
        name: data.name,
        nisn: data.nisn || null,
        gender: data.gender,
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ student }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message ?? 'Data tidak valid' },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Gagal menambah siswa' },
      { status: 500 }
    )
  }
}

export async function PATCH(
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
    const data = UpdateStudentSchema.parse(body)

    const update: Record<string, unknown> = {}
    if (data.name !== undefined) update.name = data.name
    if (data.nisn !== undefined) update.nisn = data.nisn || null
    if (data.gender !== undefined) update.gender = data.gender

    const { data: student, error } = await supabase
      .from('students')
      .update(update)
      .eq('id', data.id)
      .eq('class_id', id)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ student })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message ?? 'Data tidak valid' },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Gagal memperbarui siswa' },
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
    const { searchParams } = new URL(req.url)
    const studentId = searchParams.get('studentId')

    if (!studentId) {
      return NextResponse.json({ error: 'studentId wajib diisi' }, { status: 400 })
    }

    const { error } = await supabase
      .from('students')
      .delete()
      .eq('id', studentId)
      .eq('class_id', id)
      .eq('user_id', user.id)

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Gagal menghapus siswa' },
      { status: 500 }
    )
  }
}
