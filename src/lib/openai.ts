import OpenAI from 'openai'

function getOpenAIClient() {
  const apiKey = (process.env.OPENAI_API_KEY || '').trim()
  const baseURL = (process.env.OPENAI_BASE_URL || '').trim() || undefined

  if (!apiKey) {
    throw new Error('OPENAI_API_KEY belum diisi. Periksa file .env.local.')
  }

  return new OpenAI({ apiKey, baseURL })
}

export const openai = new Proxy({} as OpenAI, {
  get(_target, prop) {
    const client = getOpenAIClient()
    return Reflect.get(client, prop)
  },
})

// Enrai (https://enrai.web.id) mengenal id model: Chatgpt, Deepseek, GLM.
// MODEL_NAME dipakai untuk self-host (Ollama) atau menimpa default endpoint.
const usingEnrai = (process.env.OPENAI_BASE_URL || '').includes('enrai.web.id')
const modelOverride = (process.env.MODEL_NAME || '').trim() || undefined

export const MODELS = {
  fast: (process.env.OPENAI_MODEL_FAST || '').trim() || modelOverride || (usingEnrai ? 'Chatgpt' : 'gpt-4o-mini'),
  smart: (process.env.OPENAI_MODEL_SMART || '').trim() || modelOverride || (usingEnrai ? 'GLM' : 'gpt-4o'),
  cheap:
    (process.env.OPENAI_MODEL_CHEAP || '').trim() || modelOverride || (usingEnrai ? 'Chatgpt' : 'gpt-3.5-turbo'),
} as const

export type ModelType = keyof typeof MODELS
