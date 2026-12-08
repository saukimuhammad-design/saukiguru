import OpenAI from 'openai'

export type AIErrorKind = 'retryable' | 'fatal'

/** Kesalahan yang layak dicoba ulang: sibuk (429/503/502/504) atau jaringan. */
export function classifyAIError(error: unknown): AIErrorKind {
  const raw = error instanceof Error ? error.message : String(error ?? '')
  const lower = raw.toLowerCase()

  if (
    lower.includes('401') ||
    lower.includes('invalid api key') ||
    lower.includes('unauthorized') ||
    lower.includes('403') ||
    lower.includes('forbidden') ||
    lower.includes('model not found') ||
    lower.includes('not found')
  ) {
    return 'fatal'
  }

  if (
    lower.includes('429') ||
    lower.includes('rate limit') ||
    lower.includes('high demand') ||
    lower.includes('overloaded') ||
    lower.includes('503') ||
    lower.includes('unavailable') ||
    lower.includes('temporarily') ||
    lower.includes('502') ||
    lower.includes('504') ||
    lower.includes('timeout') ||
    lower.includes('timed out') ||
    lower.includes('econnrefused') ||
    lower.includes('fetch failed') ||
    lower.includes('network') ||
    lower.includes('enotfound')
  ) {
    return 'retryable'
  }

  return 'fatal'
}

export type RetryOptions = {
  /** Jumlah percobaan tambahan setelah percobaan pertama. Default 1. */
  retries?: number
  /** Batas waktu per percobaan (ms). Default 90_000. */
  timeoutMs?: number
  /** Jeda awal antar percobaan (ms), membesar secara eksponensial. Default 800. */
  baseDelayMs?: number
  signal?: AbortSignal
}

type CompletionParams = {
  model: string
  messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>
  temperature?: number
  max_tokens?: number
  response_format?: { type: 'json_object' }
}

async function requestOnce(
  client: OpenAI,
  params: CompletionParams,
  timeoutMs: number
): Promise<OpenAI.Chat.Completions.ChatCompletion> {
  const attempt = (useJsonMode: boolean) =>
    client.chat.completions.create(
      {
        ...params,
        ...(useJsonMode ? { response_format: { type: 'json_object' } as const } : {}),
      },
      { signal: AbortSignal.timeout(timeoutMs), maxRetries: 0 }
    )

  try {
    return (await attempt(true)) as OpenAI.Chat.Completions.ChatCompletion
  } catch (error) {
    const message = error instanceof Error ? error.message : ''
    const unsupportedJsonMode =
      /response_format|json_object|invalid parameters/i.test(message)

    if (!unsupportedJsonMode) throw error

    // Sebagian endpoint OpenAI-compatible (mis. Ollama) tidak mendukung json_object.
    return (await attempt(false)) as OpenAI.Chat.Completions.ChatCompletion
  }
}

/**
 * Panggil chat completions dengan batas waktu per percobaan dan retry
 * terbatas untuk error yang bersifat sementara (429/5xx/jaringan).
 * Jangan retry error 401/403/model tidak ditemukan — ulangi hanya
 * memperbesar durasi kegagalan.
 */
export async function chatCompletionWithRetry(
  client: OpenAI,
  params: CompletionParams,
  options: RetryOptions = {}
): Promise<OpenAI.Chat.Completions.ChatCompletion> {
  const retries = Math.max(0, options.retries ?? 1)
  const timeoutMs = options.timeoutMs ?? 90_000
  const baseDelayMs = options.baseDelayMs ?? 800

  let lastError: unknown

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    if (options.signal?.aborted) {
      throw new Error('Permintaan dibatalkan oleh pengguna.')
    }

    const startedAt = Date.now()
    try {
      const completion = await requestOnce(client, params, timeoutMs)
      if (completion?.choices?.length) return completion
      lastError = new Error('Layanan AI tidak mengembalikan pilihan jawaban.')
    } catch (error) {
      lastError = error
      if (classifyAIError(error) === 'fatal') throw error
      if (attempt === retries) break
    }

    const elapsed = Date.now() - startedAt
    const remaining = timeoutMs - elapsed
    // Jeda makin lama, tapi jangan lebih panjang dari sisa waktu percobaan.
    const backoff = baseDelayMs * 2 ** attempt
    const wait = Math.min(backoff, Math.max(0, remaining))
    if (wait > 0 && attempt < retries) {
      await new Promise((resolve) => setTimeout(resolve, wait))
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error('Gagal membuat dokumen setelah beberapa percobaan.')
}