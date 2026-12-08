import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

export const dynamic = 'force-dynamic'

const JournalSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  topic: z.string().trim().min(1).max(200),
  activity: z.string().trim().max(2000).optional().or(z.literal('')),
  notes: z.string().trim().max(2000).optional().or(z.literal('')),
  followUp: z.string().trim().max(2000).optional().or(z.literal('')),
})

const UpdateJournalSchema = JournalSchema.partial().extend({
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
      .from('teaching_journals')
      .select('*')
      .eq('class_id', id)
      .eq('user_id', user.id)
      .order('date', { ascending: false })

    if (error) throw error

    return NextResponse.json({ journals: data ?? [] })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Gagal mengambil jurnal' },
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
    const data = JournalSchema.parse(body)

    const { data: journal, error } = await supabase
      .from('teaching_journals')
      .insert({
        class_id: id,
        user_id: user.id,
        date: data.date || new Date().toISOString().slice(0, 10),
        topic: data.topic,
        activity: data.activity || null,
        notes: data.notes || null,
        follow_up: data.followUp || null,
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ journal }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message ?? 'Data tidak valid' },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Gagal menambah jurnal' },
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
    const data = UpdateJournalSchema.parse(body)

    const update: Record<string, unknown> = {}
    if (data.date !== undefined) update.date = data.date
    if (data.topic !== undefined) update.topic = data.topic
    if (data.activity !== undefined) update.activity = data.activity || null
    if (data.notes !== undefined) update.notes = data.notes || null
    if (data.followUp !== undefined) update.follow_up = data.followUp || null

    const { data: journal, error } = await supabase
      .from('teaching_journals')
      .update(update)
      .eq('id', data.id)
      .eq('class_id', id)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ journal })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message ?? 'Data tidak valid' },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Gagal memperbarui jurnal' },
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
    const journalId = searchParams.get('journalId')

    if (!journalId) {
      return NextResponse.json({ error: 'journalId wajib diisi' }, { status: 400 })
    }

    const { error } = await supabase
      .from('teaching_journals')
      .delete()
      .eq('id', journalId)
      .eq('class_id', id)
      .eq('user_id', user.id)

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Gagal menghapus jurnal' },
      { status: 500 }
    )
  }
}
