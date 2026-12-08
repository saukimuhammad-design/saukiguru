import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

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

    const { data: lesson, error } = await supabase
      .from('lessons')
      .select(
        `
        *,
        lesson_outputs (*)
      `
      )
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (error || !lesson) {
      return NextResponse.json({ error: 'Lesson tidak ditemukan' }, { status: 404 })
    }

    // Urutkan output terbaru lebih dulu supaya klien mudah memilih versi terakhir.
    const outputs = Array.isArray(lesson.lesson_outputs)
      ? [...lesson.lesson_outputs].sort(
          (a: { version?: number }, b: { version?: number }) => (b.version ?? 0) - (a.version ?? 0)
        )
      : []

    return NextResponse.json({ lesson: { ...lesson, lesson_outputs: outputs } })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Gagal mengambil lesson' },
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
      .from('lessons')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Gagal menghapus lesson' },
      { status: 500 }
    )
  }
}
