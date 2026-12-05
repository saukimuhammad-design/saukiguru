import { createClient } from '@/lib/supabase/server'
import { createAIClient, resolveAIConfig, resolveModel } from '@/lib/openai'
import { AIConfigSchema, friendlyAIError } from '@/lib/ai-schema'
import { PROMPTS, PromptType } from '@/lib/prompts'
import { ALL_OUTPUT_TYPES } from '@/lib/utils'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import type OpenAI from 'openai'

export const dynamic = 'force-dynamic'
export const maxDuration = 120

const OUTPUT_TYPES = ALL_OUTPUT_TYPES.map((t) => t.value) as [string, ...string[]]

const GenerateSchema = z.object({
  lessonId: z.string().uuid(),
  type: z.enum(OUTPUT_TYPES),
  model: z.enum(['fast', 'smart', 'cheap']).default('fast'),
  extraContext: z.string().trim().max(4000).optional(),
  meeting: z.number().int().min(1).max(50).default(1),
  timeAllocation: z.number().int().min(10).max(600).default(80),
  semester: z.string().trim().max(20).optional(),
  academicYear: z.string().trim().max(20).optional(),
  ai: AIConfigSchema.optional(),
})

type CompletionResult = {
  choices: Array<{ message: { content: string | null } }>
}

async function requestCompletion(
  client: OpenAI,
  model: string,
  system: string,
  user: string
): Promise<CompletionResult> {
  const base = {
    model,
    messages: [
      { role: 'system' as const, content: system },
      { role: 'user' as const, content: user },
    ],
    temperature: 0.3,
    max_tokens: 4000,
  }

  try {
    const result = await client.chat.completions.create({
      ...base,
      response_format: { type: 'json_object' },
    })
    return result as unknown as CompletionResult
  } catch (error) {
    const message = error instanceof Error ? error.message : ''
    const unsupportedJsonMode =
      message.includes('response_format') || message.includes('json_object')

    if (!unsupportedJsonMode) throw error

    // Beberapa endpoint OpenAI-compatible belum mendukung json_object.
    const result = await client.chat.completions.create(base)
    return result as unknown as CompletionResult
  }
}

function parseJsonContent(raw: string | null | undefined) {
  if (!raw) throw new Error('AI tidak mengembalikan konten')

  try {
    return JSON.parse(raw)
  } catch {
    const start = raw.indexOf('{')
    const end = raw.lastIndexOf('}')
    if (start >= 0 && end > start) {
      return JSON.parse(raw.slice(start, end + 1))
    }
    throw new Error('Respons AI bukan JSON yang valid')
  }
}

export async function POST(req: NextRequest) {
  try {
    const supabase = createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const {
      lessonId,
      type,
      model,
      extraContext,
      meeting,
      timeAllocation,
      semester,
      academicYear,
      ai,
    } = GenerateSchema.parse(body)

    const { data: lesson, error: lessonError } = await supabase
      .from('lessons')
      .select('*')
      .eq('id', lessonId)
      .eq('user_id', user.id)
      .single()

    if (lessonError || !lesson) {
      return NextResponse.json({ error: 'Lesson tidak ditemukan' }, { status: 404 })
    }

    // Ambil RPP / modul ajar versi terbaru sebagai konteks dokumen turunan.
    let rppContent: string | null = null
    if (type !== 'rpp' && type !== 'modul_ajar') {
      const { data: rppOutput } = await supabase
        .from('lesson_outputs')
        .select('content')
        .eq('lesson_id', lessonId)
        .in('type', ['modul_ajar', 'rpp'])
        .order('version', { ascending: false })
        .limit(1)
        .maybeSingle()

      rppContent = rppOutput ? JSON.stringify(rppOutput.content) : null
    }

    const promptInput = {
      subject: lesson.subject,
      grade: lesson.grade,
      topic: lesson.topic,
      curriculum: lesson.curriculum,
      standard: lesson.standard,
      semester: semester || lesson.semester || 'Ganjil',
      academicYear: academicYear || lesson.academic_year || '2025/2026',
      meeting,
      timeAllocation,
      rppContent,
      extraContext,
    }

    const prompt = PROMPTS[type as PromptType]
    if (!prompt) {
      return NextResponse.json({ error: 'Jenis dokumen tidak dikenal' }, { status: 400 })
    }

    const aiConfig = resolveAIConfig(ai)
    if (!aiConfig) {
      return NextResponse.json(
        {
          error:
            'Layanan AI belum diatur. Buka menu Pengaturan untuk mengisi Base URL, API Key, dan model.',
        },
        { status: 400 }
      )
    }

    let completion: CompletionResult
    try {
      completion = await requestCompletion(
        createAIClient(aiConfig),
        resolveModel(aiConfig, model),
        prompt,
        JSON.stringify(promptInput)
      )
    } catch (error) {
      console.error('AI generation error:', error)
      return NextResponse.json({ error: friendlyAIError(error) }, { status: 502 })
    }

    const content = parseJsonContent(completion.choices[0]?.message?.content)

    const { data: existing } = await supabase
      .from('lesson_outputs')
      .select('version')
      .eq('lesson_id', lessonId)
      .eq('type', type)
      .order('version', { ascending: false })
      .limit(1)
      .maybeSingle()

    const { data: output, error: outputError } = await supabase
      .from('lesson_outputs')
      .insert({
        lesson_id: lessonId,
        type,
        content,
        version: (existing?.version ?? 0) + 1,
      })
      .select()
      .single()

    if (outputError) throw outputError

    return NextResponse.json({ output, content })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0]?.message ?? 'Data tidak valid' }, { status: 400 })
    }
    console.error('Generation error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Gagal membuat bahan ajar' },
      { status: 500 }
    )
  }
}
