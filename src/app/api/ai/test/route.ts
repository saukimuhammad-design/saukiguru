import { createClient } from '@/lib/supabase/server'
import { createAIClient, resolveAIConfig } from '@/lib/openai'
import { chatCompletionWithRetry } from '@/lib/ai-retry'
import { AIConfigSchema, friendlyAIError } from '@/lib/ai-schema'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

export const dynamic = 'force-dynamic'
export const maxDuration = 30

const TestSchema = z.object({
  ai: AIConfigSchema,
})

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
    const { ai } = TestSchema.parse(body)

    const config = resolveAIConfig(ai)
    if (!config) {
      return NextResponse.json(
        { error: 'Base URL dan model wajib diisi.' },
        { status: 400 }
      )
    }

    const client = createAIClient(config)
    const result = await chatCompletionWithRetry(
      client,
      {
        model: config.model,
        messages: [
          {
            role: 'user',
            content: 'Balas hanya dengan satu kata: ok',
          },
        ],
        temperature: 0,
        max_tokens: 16,
      },
      { retries: 1, timeoutMs: 20_000, baseDelayMs: 600 }
    )

    const reply = result.choices[0]?.message?.content?.trim() || ''

    return NextResponse.json({ ok: true, model: config.model, reply })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message ?? 'Konfigurasi tidak valid' },
        { status: 400 }
      )
    }

    console.error('AI test error:', error)
    return NextResponse.json({ ok: false, error: friendlyAIError(error) }, { status: 502 })
  }
}
