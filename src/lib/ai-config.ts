import {
  AI_CONFIG_STORAGE_KEY,
  AIConfig,
  normalizeAIConfig,
} from './ai-providers'

/**
 * Konfigurasi AI disimpan di browser (localStorage) milik pengguna.
 * API key tidak disimpan di database agar tidak tersimpan permanen di server.
 */
export function loadAIConfig(): AIConfig | null {
  if (typeof window === 'undefined') return null

  try {
    const raw = window.localStorage.getItem(AI_CONFIG_STORAGE_KEY)
    if (!raw) return null
    return normalizeAIConfig(JSON.parse(raw) as Partial<AIConfig>)
  } catch {
    return null
  }
}

export function saveAIConfig(config: AIConfig): AIConfig | null {
  const normalized = normalizeAIConfig(config)
  if (!normalized || typeof window === 'undefined') return null

  window.localStorage.setItem(AI_CONFIG_STORAGE_KEY, JSON.stringify(normalized))
  return normalized
}

export function clearAIConfig(): void {
  if (typeof window === 'undefined') return
  window.localStorage.removeItem(AI_CONFIG_STORAGE_KEY)
}
