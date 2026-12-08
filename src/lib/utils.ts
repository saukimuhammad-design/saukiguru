import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date | string) {
  return new Date(date).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function formatRelativeTime(date: Date | string) {
  const now = new Date()
  const then = new Date(date)
  const diff = now.getTime() - then.getTime()
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days = Math.floor(diff / 86400000)
  
  if (minutes < 1) return 'Baru saja'
  if (minutes < 60) return `${minutes} menit lalu`
  if (hours < 24) return `${hours} jam lalu`
  if (days < 7) return `${days} hari lalu`
  return formatDate(date)
}

export function generateSlug(text: string) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export const CURRICULUM_OPTIONS = [
  { value: 'merdeka', label: 'Kurikulum Merdeka' },
  { value: 'ktsp', label: 'KTSP' },
  { value: 'cambridge', label: 'Cambridge' },
  { value: 'ib', label: 'International Baccalaureate' },
] as const

export const GRADE_OPTIONS = [
  'TK A', 'TK B',
  '1 SD', '2 SD', '3 SD', '4 SD', '5 SD', '6 SD',
  '7 SMP', '8 SMP', '9 SMP',
  '10 SMA', '11 SMA', '12 SMA',
  '10 SMK', '11 SMK', '12 SMK',
] as const

export const SUBJECT_OPTIONS = [
  'Pendidikan Agama', 'Pendidikan Pancasila', 'Bahasa Indonesia',
  'Matematika', 'IPA', 'IPS', 'PJOK', 'Seni Budaya',
  'Bahasa Inggris', 'Informatika', 'PKN', 'Sejarah',
  'Fisika', 'Kimia', 'Biologi', 'Ekonomi', 'Sosiologi',
  'Geografi', 'Bahasa Daerah', 'Muatan Lokal',
] as const

export const OUTPUT_TYPES = [
  { value: 'rpp', label: 'RPP (Rencana Pelaksanaan Pembelajaran)', icon: 'file-text' },
  { value: 'slide', label: 'Slide Presentasi', icon: 'presentation' },
  { value: 'soal', label: 'Bank Soal & Kuis', icon: 'help-circle' },
  { value: 'lks', label: 'LKS (Lembar Kerja Siswa)', icon: 'clipboard' },
  { value: 'rubrik', label: 'Rubrik Penilaian', icon: 'check-square' },
  { value: 'media', label: 'Media Pembelajaran', icon: 'image' },
  { value: 'remedial', label: 'Program Remedial', icon: 'rotate-ccw' },
  { value: 'enrichment', label: 'Program Pengayaan', icon: 'star' },
] as const

/**
 * Perangkat administrasi guru (dokumen AI).
 * Semua memakai format JSON seragam: { title, metadata, sections[], notes }.
 */
export const PERANGKAT_TYPES = [
  { value: 'cp_atp', label: 'CP & ATP', icon: 'list' },
  { value: 'atp', label: 'ATP (Alur Tujuan Pembelajaran)', icon: 'route' },
  { value: 'prota', label: 'Prota (Program Tahunan)', icon: 'calendar-range' },
  { value: 'promes', label: 'Promes (Program Semester)', icon: 'calendar-days' },
  { value: 'silabus', label: 'Silabus', icon: 'layers' },
  { value: 'modul_ajar', label: 'Modul Ajar / RPP', icon: 'book' },
  { value: 'lkpd', label: 'LKPD', icon: 'clipboard-list' },
  { value: 'soal_harian', label: 'Soal Harian & Kuis', icon: 'help-circle' },
  { value: 'asesmen_sumatif', label: 'Asesmen Sumatif', icon: 'check-square' },
  { value: 'soal_sts_sas', label: 'Soal STS & SAS', icon: 'file-check' },
  { value: 'deskripsi_rapor', label: 'Deskripsi Rapor', icon: 'award' },
  { value: 'paket_supervisi', label: 'Paket Siap Supervisi', icon: 'briefcase' },
  { value: 'template_administrasi', label: 'Template Administrasi Kelas', icon: 'folder' },
] as const

export const ALL_OUTPUT_TYPES = [...OUTPUT_TYPES, ...PERANGKAT_TYPES] as const

/**
 * Deskripsi singkat tiap jenis dokumen, dipakai di navigasi dan
 * keadaan kosong agar pengguna tahu isi dokumen sebelum membuatnya.
 */
export const OUTPUT_DESCRIPTIONS: Record<string, string> = {
  rpp: 'Rencana pelaksanaan pembelajaran lengkap dengan langkah, media, dan asesmen.',
  slide: 'Kerangka presentasi pembelajaran yang siap dipindahkan ke PowerPoint atau Canva.',
  soal: 'Kumpulan soal dan kuis beserta kunci jawaban untuk latihan siswa.',
  lks: 'Lembar kerja siswa berisi aktivitas, pertanyaan, dan ruang jawaban.',
  rubrik: 'Kriteria dan skala penilaian untuk menilai hasil belajar siswa.',
  media: 'Rancangan media pembelajaran visual atau digital beserta cara penggunaannya.',
  remedial: 'Program perbaikan untuk siswa yang belum mencapai tujuan pembelajaran.',
  enrichment: 'Program pengayaan untuk siswa yang sudah menguasai materi.',
  cp_atp: 'Pemetaan capaian pembelajaran dan alur tujuan pembelajaran satu semester.',
  atp: 'Urutan tujuan pembelajaran beserta alokasi waktu dan materinya.',
  prota: 'Rencana distribusi materi pembelajaran selama satu tahun ajaran.',
  promes: 'Rincian materi dan alokasi waktu per minggu dalam satu semester.',
  silabus: 'Silabus lengkap dengan kompetensi, materi, kegiatan, dan penilaian.',
  modul_ajar: 'Modul ajar lengkap sesuai Kurikulum Merdeka, siap digunakan.',
  lkpd: 'Lembar kerja peserta didik dengan aktivitas terstruktur dan refleksi.',
  soal_harian: 'Soal harian dan kuis singkat untuk mengukur pemahaman siswa.',
  asesmen_sumatif: 'Instrumen asesmen sumatif lengkap dengan kisi-kisi dan rubrik.',
  soal_sts_sas: 'Paket soal STS/SAS beserta kunci dan pedoman penskoran.',
  deskripsi_rapor: 'Kalimat deskripsi capaian siswa untuk laporan hasil belajar.',
  paket_supervisi: 'Perangkat pendukung observasi dan penilaian kinerja guru.',
  template_administrasi: 'Template administrasi kelas: daftar hadir, nilai, dan jurnal.',
}

export type OutputType = (typeof ALL_OUTPUT_TYPES)[number]['value']

export const PERANGKAT_GROUPS = [
  {
    title: 'Perencanaan',
    description: 'Dokumen kurikulum dan rencana tahunan/semester.',
    values: ['cp_atp', 'atp', 'prota', 'promes', 'silabus'],
  },
  {
    title: 'Pembelajaran',
    description: 'Modul ajar dan lembar kerja peserta didik.',
    values: ['modul_ajar', 'lkpd'],
  },
  {
    title: 'Asesmen',
    description: 'Soal harian, STS/SAS, dan asesmen sumatif.',
    values: ['soal_harian', 'asesmen_sumatif', 'soal_sts_sas'],
  },
  {
    title: 'Rapor & Supervisi',
    description: 'Deskripsi rapor, paket supervisi, dan template administrasi.',
    values: ['deskripsi_rapor', 'paket_supervisi', 'template_administrasi'],
  },
] as const

export const SEMESTER_OPTIONS = ['Ganjil', 'Genap'] as const

export const GRADE_CATEGORIES = [
  { value: 'harian', label: 'Nilai Harian' },
  { value: 'kuis', label: 'Kuis' },
  { value: 'sts', label: 'STS' },
  { value: 'sas', label: 'SAS' },
  { value: 'sumatif', label: 'Asesmen Sumatif' },
  { value: 'proyek', label: 'Proyek' },
  { value: 'praktik', label: 'Praktik' },
  { value: 'sikap', label: 'Sikap' },
] as const

export const ATTENDANCE_STATUSES = [
  { value: 'hadir', label: 'Hadir', color: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
  { value: 'sakit', label: 'Sakit', color: 'text-amber-700 bg-amber-50 border-amber-200' },
  { value: 'izin', label: 'Izin', color: 'text-blue-700 bg-blue-50 border-blue-200' },
  { value: 'alpa', label: 'Alpa', color: 'text-red-700 bg-red-50 border-red-200' },
] as const

export function isPerangkatType(value: string): boolean {
  return PERANGKAT_TYPES.some((t) => t.value === value)
}

export function getOutputMeta(value: string) {
  return ALL_OUTPUT_TYPES.find((t) => t.value === value)
}

export function getOutputLabel(value: string): string {
  return getOutputMeta(value)?.label ?? value
}

/**
 * Pengelompokan dokumen untuk navigasi. "Inti" adalah 8 output lama,
 * sisanya perangkat administrasi guru.
 */
export const OUTPUT_GROUPS = [
  {
    title: 'Bahan Ajar Inti',
    description: 'RPP, slide, soal, LKS, rubrik, media, remedial, pengayaan.',
    values: OUTPUT_TYPES.map((t) => t.value),
  },
  ...PERANGKAT_GROUPS,
] as const

export const OUTPUT_STATUS_LABELS: Record<string, string> = {
  draft: 'Draft',
  final: 'Final',
}

export function averageScore(scores: Array<number | null | undefined>): number | null {
  const valid = scores.filter((s): s is number => typeof s === 'number' && !Number.isNaN(s))
  if (valid.length === 0) return null
  return Math.round((valid.reduce((a, b) => a + b, 0) / valid.length) * 100) / 100
}

export function predicateFromScore(score: number | null): string {
  if (score === null) return '-'
  if (score >= 90) return 'A'
  if (score >= 80) return 'B'
  if (score >= 70) return 'C'
  return 'D'
}

export function scoreDescription(score: number | null): string {
  if (score === null) return 'Belum dinilai'
  if (score >= 90) return 'Sangat baik'
  if (score >= 80) return 'Baik'
  if (score >= 70) return 'Cukup'
  return 'Perlu bimbingan'
}

/**
 * Ubah error PostgREST yang teknis menjadi pesan yang bisa ditindaklanjuti.
 * Muncul terutama saat `supabase/schema.sql` belum dijalankan di project.
 */
export function friendlyDbError(message: string, fallback = 'Terjadi kesalahan'): string {
  const text = message?.trim() || fallback
  if (
    /could not find the table 'public\./i.test(text) ||
    /relation "public\./i.test(text) ||
    /column .+ does not exist/i.test(text)
  ) {
    return 'Database Supabase belum diperbarui. Jalankan file supabase/schema.sql di SQL Editor Supabase, lalu muat ulang halaman ini.'
  }
  return text
}

