import { createClient } from '@/lib/supabase/server'
import { friendlyAIError } from '@/lib/ai-schema'
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

export const dynamic = 'force-dynamic'
export const maxDuration = 30

const ModelsSchema = z.object({
  ai: z.object({
    provider: z.string().trim().max(60).optional().default('custom'),
    baseUrl: z
      .string()
      .trim()
      .min(1, 'Base URL wajib diisi')
      .max(500)
      .refine(
        (value) => /^https?:\/\//i.test(value),
        'Base URL harus diawali http:// atau https://'
      ),
    apiKey: z.string().trim().max(2000).optional().default(''),
  }),
})

function extractModelIds(payload: unknown): string[] {
  const ids = new Set<string>()

  if (payload && typeof payload === 'object') {
    const record = payload as Record<string, unknown>

    const data = record.data
    if (Array.isArray(data)) {
      for (const item of data) {
        if (item && typeof item === 'object') {
          const id = (item as Record<string, unknown>).id
          if (typeof id === 'string' && id.trim()) ids.add(id.trim())
        }
      }
    }

    // Sebagian endpoint (mis. Ollama native) memakai bentuk { models: [...] }.
    const models = record.models
    if (Array.isArray(models)) {
      for (const item of models) {
        if (item && typeof item === 'object') {
          const entry = item as Record<string, unknown>
          const id = entry.id ?? entry.name ?? entry.model
          if (typeof id === 'string' && id.trim()) ids.add(id.trim())
        } else if (typeof item === 'string' && item.trim()) {
          ids.add(item.trim())
        }
      }
    }
  }

  return Array.from(ids).sort((a, b) => a.localeCompare(b))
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
    const { ai } = ModelsSchema.parse(body)

    const baseUrl = ai.baseUrl.replace(/\/+$/, '')
    const headers: Record<string, string> = { Accept: 'application/json' }
    if (ai.apiKey) headers.Authorization = `Bearer ${ai.apiKey}`

    let response: Response
    try {
      response = await fetch(`${baseUrl}/models`, {
        headers,
        cache: 'no-store',
        signal: AbortSignal.timeout(20000),
      })
    } catch (error) {
      return NextResponse.json(
        {
          error: friendlyAIError(error),
          models: [],
        },
        { status: 502 }
      )
    }

    if (!response.ok) {
      const detail = await response.text().catch(() => '')
      return NextResponse.json(
        {
          error: friendlyAIError(
            new Error(`${response.status} ${response.statusText} ${detail.slice(0, 200)}`)
          ),
          models: [],
        },
        { status: response.status === 401 || response.status === 403 ? 401 : 502 }
      )
    }

    const payload = await response.json().catch(() => null)
    if (!payload) {
      return NextResponse.json(
        { error: 'Respons daftar model bukan JSON yang valid.', models: [] },
        { status: 502 }
      )
    }

    const models = extractModelIds(payload)

    return NextResponse.json({ models })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message ?? 'Konfigurasi tidak valid', models: [] },
        { status: 400 }
      )
    }

    console.error('AI models error:', error)
    return NextResponse.json(
      { error: friendlyAIError(error), models: [] },
      { status: 500 }
    )
  }
}
