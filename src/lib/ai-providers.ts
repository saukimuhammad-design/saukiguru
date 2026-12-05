export interface AIProviderPreset {
  id: string
  label: string
  baseUrl: string
  model: string
  description?: string
  apiKeyOptional?: boolean
}

/**
 * Preset layanan AI yang kompatibel dengan API OpenAI.
 * Pengguna tetap bisa memilih "Custom" dan mengisi base URL sendiri,
 * sehingga tidak terikat pada satu penyedia tertentu.
 */
export const AI_PROVIDERS: AIProviderPreset[] = [
  {
    id: 'openai',
    label: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o-mini',
    description: 'API resmi OpenAI.',
  },
  {
    id: 'openrouter',
    label: 'OpenRouter',
    baseUrl: 'https://openrouter.ai/api/v1',
    model: 'openai/gpt-4o-mini',
    description: 'Banyak model dari berbagai penyedia dengan satu API key.',
  },
  {
    id: 'groq',
    label: 'Groq',
    baseUrl: 'https://api.groq.com/openai/v1',
    model: 'llama-3.3-70b-versatile',
    description: 'Inferensi cepat untuk model open-source.',
  },
  {
    id: 'deepseek',
    label: 'DeepSeek',
    baseUrl: 'https://api.deepseek.com/v1',
    model: 'deepseek-chat',
    description: 'Model DeepSeek via endpoint OpenAI-compatible.',
  },
  {
    id: 'gemini',
    label: 'Google Gemini',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    model: 'gemini-2.0-flash',
    description: 'Endpoint OpenAI-compatible dari Google Gemini.',
  },
  {
    id: 'ollama',
    label: 'Ollama (lokal)',
    baseUrl: 'http://localhost:11434/v1',
    model: 'llama3.1:8b',
    description: 'Server model lokal. API key tidak wajib.',
    apiKeyOptional: true,
  },
  {
    id: 'custom',
    label: 'Custom (OpenAI-compatible)',
    baseUrl: '',
    model: '',
    description: 'Endpoint apa pun yang mendukung format chat completions OpenAI.',
    apiKeyOptional: true,
  },
]

export interface AIConfig {
  provider: string
  baseUrl: string
  apiKey: string
  model: string
}

export const AI_CONFIG_STORAGE_KEY = 'guruapp.ai-config.v1'

export function getAIProvider(id: string): AIProviderPreset | undefined {
  return AI_PROVIDERS.find((provider) => provider.id === id)
}

/**
 * Bersihkan dan validasi konfigurasi AI. Mengembalikan null bila
 * base URL atau model belum diisi.
 */
export function normalizeAIConfig(
  input: Partial<AIConfig> | null | undefined
): AIConfig | null {
  if (!input) return null

  const baseUrl = (input.baseUrl || '').trim()
  const model = (input.model || '').trim()

  if (!baseUrl || !model) return null

  return {
    provider: (input.provider || 'custom').trim() || 'custom',
    baseUrl,
    apiKey: (input.apiKey || '').trim(),
    model,
  }
}

export function isAIConfigUsable(config: AIConfig | null): config is AIConfig {
  return Boolean(config && config.baseUrl && config.model)
}
