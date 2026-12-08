import { createClient } from '@/lib/supabase/server'
import { createAIClient, resolveAIConfig, resolveModel } from '@/lib/openai'
import { chatCompletionWithRetry } from '@/lib/ai-retry'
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
  choices: Array<{
    message: { content: string | null }
    finish_reason?: string | null
  }>
}

type CompletionParams = {
  model: string
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>
  temperature?: number
  max_tokens?: number
  response_format?: { type: 'json_object' }
}

// Model reasoning (mis. GLM, DeepSeek R1) memakai sebagian token untuk berpikir
// sebelum menulis jawaban. Batas 4.000 token membuat output JSON terpotong,
// jadi mulai dari 8.000 dan ulangi dengan 16.000 bila masih terpotong.
const INITIAL_MAX_TOKENS = 8000
const RETRY_MAX_TOKENS = 16000

/** Batas waktu per percobaan dan jumlah percobaan ulang. */
const GENERATION_TIMEOUT_MS = 110_000
const GENERATION_RETRIES = 1
const GENERATION_BASE_DELAY_MS = 1_500

function needsMoreTokens(result: CompletionResult): boolean {
  const choice = result.choices[0]
  if (!choice) return true
  const content = choice.message?.content
  return choice.finish_reason === 'length' || !content || !content.trim()
}

/**
 * Panggil model. Bila jawaban kosong/terpotong karena batas token,
 * ulangi sekali dengan batas token lebih besar.
 */
async function generateCompletion(
  client: OpenAI,
  model: string,
  system: string,
  user: string
): Promise<CompletionResult> {
  const params = (maxTokens: number): CompletionParams => ({
    model,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
    temperature: 0.3,
    max_tokens: maxTokens,
    response_format: { type: 'json_object' },
  })

  const run = (maxTokens: number) =>
    chatCompletionWithRetry(client, params(maxTokens), {
      retries: GENERATION_RETRIES,
      timeoutMs: GENERATION_TIMEOUT_MS,
      baseDelayMs: GENERATION_BASE_DELAY_MS,
    })

  const first = await run(INITIAL_MAX_TOKENS)
  if (!needsMoreTokens(first as unknown as CompletionResult)) {
    return first as unknown as CompletionResult
  }

  return (await run(RETRY_MAX_TOKENS)) as unknown as CompletionResult
}

function parseJsonContent(raw: string | null | undefined) {
  if (!raw || !raw.trim()) {
    throw new Error('AI tidak mengembalikan konten')
  }

  // Bersihkan pembungkus code fence bila model menambahkannya.
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim()

  try {
    return JSON.parse(cleaned)
  } catch {
    // Coba ambil objek JSON di antara kurung kurawal pertama dan terakhir.
    const start = cleaned.indexOf('{')
    const end = cleaned.lastIndexOf('}')
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1))
      } catch {
        // lanjut ke error yang ramah di bawah
      }
    }
    throw new Error('Respons AI bukan JSON yang valid')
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
      completion = await generateCompletion(
        createAIClient(aiConfig),
        resolveModel(aiConfig, model),
        prompt,
        JSON.stringify(promptInput)
      )
    } catch (error) {
      console.error('AI generation error:', error)
      return NextResponse.json({ error: friendlyAIError(error) }, { status: 502 })
    }

    let content: unknown
    try {
      content = parseJsonContent(completion.choices[0]?.message?.content)
    } catch (error) {
      console.error('AI JSON parse error:', error)
      const truncated = completion.choices[0]?.finish_reason === 'length'
      return NextResponse.json(
        {
          error: truncated
            ? 'Jawaban AI terpotong sebelum selesai. Coba lagi, atau pilih model dengan batas output lebih besar.'
            : 'Layanan AI tidak mengembalikan JSON yang valid. Coba lagi atau ganti model.',
        },
        { status: 502 }
      )
    }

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
      return NextResponse.json({ error: error.issues[0]?.message ?? 'Data tidak valid' }, { status: 400 })
    }
    console.error('Generation error:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Gagal membuat bahan ajar' },
      { status: 500 }
    )
  }
}
