import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

export const dynamic = 'force-dynamic'

const ClassSchema = z.object({
  name: z.string().trim().min(1).max(120),
  grade: z.string().trim().min(1).max(50),
  subject: z.string().trim().max(100).optional().or(z.literal('')),
  semester: z.string().trim().max(20).optional().or(z.literal('')),
  academicYear: z.string().trim().max(20).optional().or(z.literal('')),
  homeroom: z.string().trim().max(120).optional().or(z.literal('')),
  schoolName: z.string().trim().max(150).optional().or(z.literal('')),
})

export async function GET() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data, error, count } = await supabase
      .from('classes')
      .select('*, students(count)', { count: 'exact' })
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) throw error

    const classes = (data ?? []).map((row: any) => {
      const countValue = Array.isArray(row.students) ? row.students[0]?.count : 0
      const { students, ...rest } = row
      return { ...rest, student_count: countValue ?? 0 }
    })

    return NextResponse.json({ classes, total: count ?? classes.length })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Gagal mengambil data kelas' },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const data = ClassSchema.parse(body)

    const { data: created, error } = await supabase
      .from('classes')
      .insert({
        user_id: user.id,
        name: data.name,
        grade: data.grade,
        subject: data.subject || null,
        semester: data.semester || 'Ganjil',
        academic_year: data.academicYear || null,
        homeroom: data.homeroom || null,
        school_name: data.schoolName || null,
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ class: created }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message ?? 'Data tidak valid' },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Gagal membuat kelas' },
      { status: 500 }
    )
  }
}
