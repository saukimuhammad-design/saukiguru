import OpenAI from 'openai'
import { AIConfig, normalizeAIConfig } from './ai-providers'

/**
 * Konfigurasi fallback dari environment (opsional).
 * Aplikasi lebih mengutamakan konfigurasi yang diisi pengguna
 * lewat menu Pengaturan.
 */
export function getEnvAIConfig(): AIConfig | null {
  const apiKey = (process.env.OPENAI_API_KEY || '').trim()
  const baseUrl = (process.env.OPENAI_BASE_URL || '').trim()
  const model = (process.env.MODEL_NAME || '').trim()

  if (!apiKey && !baseUrl) return null

  return normalizeAIConfig({
    provider: 'env',
    baseUrl: baseUrl || 'https://api.openai.com/v1',
    apiKey,
    model: model || 'gpt-4o-mini',
  })
}

/** Pilih konfigurasi dari input pengguna, atau fallback ke environment. */
export function resolveAIConfig(
  override?: Partial<AIConfig> | null
): AIConfig | null {
  return normalizeAIConfig(override) || getEnvAIConfig()
}

export function createAIClient(config: AIConfig): OpenAI {
  return new OpenAI({
    apiKey: config.apiKey || 'not-needed',
    baseURL: config.baseUrl,
  })
}

export type ModelType = 'fast' | 'smart' | 'cheap'

/**
 * Tentukan model yang dipakai. Untuk konfigurasi dari pengaturan,
 * satu model dipakai untuk semua jenis dokumen. Konfigurasi environment
 * tetap mendukung penimpaan per tingkat.
 */
export function resolveModel(config: AIConfig, tier: ModelType = 'fast'): string {
  if (config.provider === 'env') {
    const envModel =
      tier === 'smart'
        ? process.env.OPENAI_MODEL_SMART
        : tier === 'cheap'
          ? process.env.OPENAI_MODEL_CHEAP
          : process.env.OPENAI_MODEL_FAST

    const trimmed = (envModel || '').trim()
    if (trimmed) return trimmed
  }

  return config.model
}
