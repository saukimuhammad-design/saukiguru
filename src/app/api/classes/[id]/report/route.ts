import { createClient } from '@/lib/supabase/server'
import { averageScore, predicateFromScore, scoreDescription } from '@/lib/utils'
import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

const CATEGORIES = ['harian', 'kuis', 'sts', 'sas', 'sumatif', 'proyek', 'praktik', 'sikap']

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

    const { data: classRow, error: classError } = await supabase
      .from('classes')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (classError || !classRow) {
      return NextResponse.json({ error: 'Kelas tidak ditemukan' }, { status: 404 })
    }

    const [{ data: students, error: studentError }, { data: grades, error: gradeError }] =
      await Promise.all([
        supabase
          .from('students')
          .select('*')
          .eq('class_id', id)
          .eq('user_id', user.id)
          .order('name', { ascending: true }),
        supabase.from('grades').select('*').eq('class_id', id).eq('user_id', user.id),
      ])

    if (studentError) throw studentError
    if (gradeError) throw gradeError

    const gradeList = (grades ?? []) as Array<{
      student_id: string
      category: string
      score: number | string | null
    }>

    const report = ((students ?? []) as Array<{
      id: string
      name: string
      nisn: string | null
      gender: string | null
    }>).map((student) => {
      const scores: Record<string, number | null> = {}
      for (const category of CATEGORIES) {
        const grade = gradeList.find(
          (g) => g.student_id === student.id && g.category === category
        )
        scores[category] =
          grade && grade.score !== null && grade.score !== undefined ? Number(grade.score) : null
      }
      const average = averageScore(Object.values(scores))
      const predicate = predicateFromScore(average)
      const description = average === null
        ? 'Belum ada nilai.'
        : `${scoreDescription(average)} pada mata pelajaran ${classRow.subject || 'ini'}.`

      return {
        studentId: student.id,
        name: student.name,
        nisn: student.nisn,
        gender: student.gender,
        scores,
        average,
        predicate,
        description,
      }
    })

    const averages = report
      .map((r) => r.average)
      .filter((v): v is number => typeof v === 'number')

    const classAverage = averageScore(averages)

    return NextResponse.json({
      class: classRow,
      categories: CATEGORIES,
      report,
      summary: {
        studentCount: report.length,
        gradedCount: averages.length,
        classAverage,
        highest: averages.length ? Math.max(...averages) : null,
        lowest: averages.length ? Math.min(...averages) : null,
      },
    })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Gagal menyusun rekap rapor' },
      { status: 500 }
    )
  }
}
