import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

export const dynamic = 'force-dynamic'

const UpdateClassSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  grade: z.string().trim().min(1).max(50).optional(),
  subject: z.string().trim().max(100).nullable().optional(),
  semester: z.string().trim().max(20).nullable().optional(),
  academicYear: z.string().trim().max(20).nullable().optional(),
  homeroom: z.string().trim().max(120).nullable().optional(),
  schoolName: z.string().trim().max(150).nullable().optional(),
})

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

    const { data: classRow, error } = await supabase
      .from('classes')
      .select('*, students(*)')
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (error || !classRow) {
      return NextResponse.json({ error: 'Kelas tidak ditemukan' }, { status: 404 })
    }

    const students = Array.isArray(classRow.students)
      ? [...classRow.students].sort((a: any, b: any) => a.name.localeCompare(b.name))
      : []

    return NextResponse.json({ class: { ...classRow, students } })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Gagal mengambil kelas' },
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
    const data = UpdateClassSchema.parse(body)

    const update: Record<string, unknown> = {}
    if (data.name !== undefined) update.name = data.name
    if (data.grade !== undefined) update.grade = data.grade
    if (data.subject !== undefined) update.subject = data.subject
    if (data.semester !== undefined) update.semester = data.semester
    if (data.academicYear !== undefined) update.academic_year = data.academicYear
    if (data.homeroom !== undefined) update.homeroom = data.homeroom
    if (data.schoolName !== undefined) update.school_name = data.schoolName

    const { data: updated, error } = await supabase
      .from('classes')
      .update(update)
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ class: updated })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message ?? 'Data tidak valid' },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Gagal memperbarui kelas' },
      { status: 500 }
    )
  }
}

export async function DELETE(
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

    const { error } = await supabase
      .from('classes')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Gagal menghapus kelas' },
      { status: 500 }
    )
  }
}
