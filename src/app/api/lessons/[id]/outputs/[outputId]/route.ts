import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

export const dynamic = 'force-dynamic'

const UpdateSchema = z.object({
  content: z.record(z.string(), z.any()),
})

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; outputId: string }> }
) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id, outputId } = await params
    const body = await req.json()
    const { content } = UpdateSchema.parse(body)

    const { data: output, error } = await supabase
      .from('lesson_outputs')
      .update({ content })
      .eq('id', outputId)
      .eq('lesson_id', id)
      .select()
      .single()

    if (error) throw error

    if (!output) {
      return NextResponse.json({ error: 'Output tidak ditemukan' }, { status: 404 })
    }

    return NextResponse.json({ output })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: 'Konten JSON tidak valid' }, { status: 400 })
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Gagal menyimpan perubahan' },
      { status: 500 }
    )
  }
}
