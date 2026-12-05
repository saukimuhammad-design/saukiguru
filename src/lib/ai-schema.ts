import { z } from 'zod'

/**
 * Validasi konfigurasi layanan AI yang dikirim dari halaman Pengaturan.
 * API key boleh kosong untuk endpoint lokal (mis. Ollama).
 */
export const AIConfigSchema = z.object({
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
  model: z.string().trim().min(1, 'Model wajib diisi').max(200),
})

export type AIConfigInput = z.infer<typeof AIConfigSchema>

/** Ubah error dari penyedia AI menjadi pesan yang mudah dipahami. */
export function friendlyAIError(error: unknown): string {
  const raw = error instanceof Error ? error.message : String(error ?? '')
  const lower = raw.toLowerCase()

  if (raw.includes('401') || lower.includes('invalid api key') || lower.includes('unauthorized')) {
    return 'API key ditolak oleh layanan AI. Periksa kembali API key Anda.'
  }
  if (raw.includes('403') || lower.includes('forbidden')) {
    return 'Akses ditolak oleh layanan AI. Pastikan API key memiliki izin untuk model tersebut.'
  }
  if (raw.includes('404') || lower.includes('model not found') || lower.includes('not found')) {
    return 'Model atau Base URL tidak ditemukan. Periksa nama model dan alamat endpoint.'
  }
  if (raw.includes('429') || lower.includes('rate limit')) {
    return 'Kuota/rate limit layanan AI tercapai. Coba lagi beberapa saat lagi.'
  }
  if (
    lower.includes('econnrefused') ||
    lower.includes('connection error') ||
    lower.includes('fetch failed') ||
    lower.includes('network') ||
    lower.includes('enotfound')
  ) {
    return 'Tidak dapat terhubung ke layanan AI. Periksa Base URL dan koneksi internet/server.'
  }
  if (raw.includes('400') && lower.includes('response_format')) {
    return 'Layanan AI tidak mendukung mode JSON. Coba model lain atau endpoint yang kompatibel.'
  }
  if (lower.includes('timeout') || lower.includes('timed out')) {
    return 'Layanan AI terlalu lama merespons. Coba lagi atau gunakan model yang lebih cepat.'
  }

  return raw || 'Terjadi kesalahan saat menghubungi layanan AI.'
}
