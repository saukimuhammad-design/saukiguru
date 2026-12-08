import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

export const dynamic = 'force-dynamic'

const LessonSchema = z.object({
  subject: z.string().trim().min(1).max(100),
  grade: z.string().trim().min(1).max(50),
  topic: z.string().trim().min(1).max(200),
  curriculum: z.enum(['merdeka', 'ktsp', 'cambridge', 'ib']).default('merdeka'),
  standard: z.string().trim().max(5000).optional().or(z.literal('')),
  semester: z.string().trim().max(20).optional().or(z.literal('')),
  academicYear: z.string().trim().max(20).optional().or(z.literal('')),
})

export async function GET(req: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1)
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '10', 10) || 10))
    const subject = searchParams.get('subject')
    const grade = searchParams.get('grade')
    const search = searchParams.get('search')

    let query = supabase
      .from('lessons')
      .select(
        `
        *,
        lesson_outputs (id, type, version, created_at)
      `,
        { count: 'exact' }
      )
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .range((page - 1) * limit, page * limit - 1)

    if (subject) query = query.ilike('subject', `%${subject}%`)
    if (grade) query = query.eq('grade', grade)
    if (search) query = query.or(`topic.ilike.%${search}%,subject.ilike.%${search}%`)

    const { data, error, count } = await query

    if (error) throw error

    return NextResponse.json({ lessons: data ?? [], page, limit, total: count ?? 0 })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Gagal mengambil lesson' },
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
    const data = LessonSchema.parse(body)

    const { data: lesson, error } = await supabase
      .from('lessons')
      .insert({
        subject: data.subject,
        grade: data.grade,
        topic: data.topic,
        curriculum: data.curriculum,
        standard: data.standard ? data.standard : null,
        semester: data.semester ? data.semester : 'Ganjil',
        academic_year: data.academicYear ? data.academicYear : null,
        user_id: user.id,
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ lesson }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues[0]?.message ?? 'Data tidak valid' }, { status: 400 })
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Gagal membuat lesson' },
      { status: 500 }
    )
  }
}
