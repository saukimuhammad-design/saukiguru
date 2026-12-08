"use client"

import { useMemo, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { Loader2, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { toast } from "@/hooks/use-toast"
import { ALL_OUTPUT_TYPES } from "@/lib/utils"
import { loadAIConfig } from "@/lib/ai-config"
import { LessonDetailClient } from "./lesson-detail-client"

export type OutputType = (typeof ALL_OUTPUT_TYPES)[number]["value"]

export interface LessonOutput {
  id: string
  type: OutputType
  content: any
  version: number
  created_at: string
}

export interface Lesson {
  id: string
  subject: string
  grade: string
  topic: string
  curriculum: string | null
  standard: string | null
  semester: string | null
  academic_year: string | null
  created_at: string
  lesson_outputs: LessonOutput[]
}

export default function LessonDetailPage() {
  const params = useParams()
  const router = useRouter()
  const queryClient = useQueryClient()
  const lessonId = params.id as string
  const [activeOutput, setActiveOutput] = useState<OutputType>('rpp')

  const { data: lessonData, isLoading, isError, error } = useQuery({
    queryKey: ['lesson', lessonId],
    queryFn: async () => {
      const res = await fetch(`/api/lessons/${lessonId}`)
      if (res.status === 401) {
        router.replace(`/auth/login?next=/dashboard/lesson/${lessonId}`)
        throw new Error('Sesi berakhir')
      }
      if (!res.ok) {
        const json = await res.json().catch(() => ({}))
        throw new Error(json.error || 'Lesson tidak ditemukan')
      }
      return res.json() as Promise<{ lesson: Lesson }>
    },
    enabled: !!lessonId,
  })

  const lesson = lessonData?.lesson

  // Ambil versi terbaru per jenis output.
  const latestOutputs = useMemo(() => {
    const map = new Map<OutputType, LessonOutput>()
    for (const output of lesson?.lesson_outputs ?? []) {
      const current = map.get(output.type)
      if (!current || output.version > current.version) map.set(output.type, output)
    }
    return map
  }, [lesson])

  const currentOutput = latestOutputs.get(activeOutput)

  const generateMutation = useMutation({
    mutationFn: async (type: OutputType) => {
      const ai = loadAIConfig()
      if (!ai) {
        throw new Error('Layanan AI belum diatur. Buka menu Pengaturan terlebih dahulu.')
      }
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lessonId, type, ai }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json.error || 'Gagal generate')
      return json
    },
    onSuccess: (_data: unknown, type: OutputType) => {
      queryClient.invalidateQueries({ queryKey: ['lesson', lessonId] })
      queryClient.invalidateQueries({ queryKey: ['lessons'] })
      toast({
        title: 'Berhasil',
        description: `${ALL_OUTPUT_TYPES.find((t) => t.value === type)?.label ?? type} berhasil dibuat.`,
        variant: 'success',
      })
    },
    onError: (err: Error) => {
      toast({ title: 'Gagal generate', description: err.message, variant: 'destructive' })
      // Teruskan pesan error ke OutputRenderer agar muncul di blok merah
      setGenerateError(err.message)
    },
  })
  
  // State error untuk ditampilkan di OutputRenderer
  const [generateError, setGenerateError] = useState<string | null>(null)

  const saveMutation = useMutation({
    mutationFn: async ({ outputId, content }: { outputId: string; content: unknown }) => {
      const res = await fetch(`/api/lessons/${lessonId}/outputs/${outputId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json.error || 'Gagal menyimpan perubahan')
      return json
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lesson', lessonId] })
      toast({ title: 'Tersimpan', description: 'Perubahan berhasil disimpan.', variant: 'success' })
    },
    onError: (err: Error) =>
      toast({ title: 'Gagal menyimpan', description: err.message, variant: 'destructive' }),
  })

  const deleteMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/lessons/${lessonId}`, { method: 'DELETE' })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json.error || 'Gagal menghapus lesson')
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lessons'] })
      toast({ title: 'Dihapus', description: 'Lesson berhasil dihapus.', variant: 'success' })
      router.push('/dashboard/lessons')
      router.refresh()
    },
    onError: (err: Error) =>
      toast({ title: 'Gagal menghapus', description: err.message, variant: 'destructive' }),
  })

  const handleExport = (format: 'json' | 'md') => {
    if (!currentOutput) return
    const content =
      format === 'json'
        ? JSON.stringify(currentOutput.content, null, 2)
        : jsonToMarkdown(currentOutput.content)
    const blob = new Blob([content], {
      type: format === 'json' ? 'application/json' : 'text/markdown',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    const safeTopic = (lesson?.topic || 'lesson').replace(/[^\w-]+/g, '_')
    a.download = `${safeTopic}-${activeOutput}.${format}`
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleCopy = async () => {
    if (!currentOutput) return
    try {
      await navigator.clipboard.writeText(JSON.stringify(currentOutput.content, null, 2))
      toast({ title: 'Disalin', description: 'JSON disalin ke clipboard.', variant: 'success' })
    } catch {
      toast({ title: 'Gagal menyalin', variant: 'destructive' })
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-blue-700" />
      </div>
    )
  }

  if (isError || !lesson) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <Card className="w-full max-w-md">
          <CardContent className="py-10 text-center">
            <p className="mb-4 text-sm text-red-700">
              {error instanceof Error ? error.message : 'Lesson tidak ditemukan'}
            </p>
            <Button onClick={() => router.push('/dashboard')}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Kembali ke Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <LessonDetailClient
      lesson={lesson}
      activeOutput={activeOutput}
      setActiveOutput={setActiveOutput}
      latestOutputs={latestOutputs}
      currentOutput={currentOutput}
      onGenerate={(type) => {
        if (!loadAIConfig()) {
          toast({
            title: 'Atur layanan AI',
            description:
              'Buka menu Pengaturan untuk mengisi Base URL, API Key, dan model.',
            variant: 'destructive',
          })
          router.push('/dashboard/settings')
          return
        }
        generateMutation.mutate(type)
      }}
      isGenerating={generateMutation.isPending}
      onSave={(content) => {
        if (!currentOutput) return
        saveMutation.mutate({ outputId: currentOutput.id, content })
      }}
      isSaving={saveMutation.isPending}
      onDelete={() => {
        if (window.confirm(`Hapus lesson "${lesson.topic}"? Semua output ikut terhapus.`)) {
          deleteMutation.mutate()
        }
      }}
      isDeleting={deleteMutation.isPending}
      onExport={handleExport}
      onCopy={handleCopy}
      generateError={generateError}
    />
  )
}

function jsonToMarkdown(value: any): string {
  let md = ''
  const process = (val: any, prefix = '') => {
    if (Array.isArray(val)) {
      val.forEach((item, i) => process(item, `${prefix}${i + 1}. `))
    } else if (typeof val === 'object' && val !== null) {
      Object.entries(val).forEach(([k, v]) => {
        const newPrefix = prefix ? `${prefix}${k}: ` : `${k}: `
        if (typeof v === 'object') {
          md += `${newPrefix}\n`
          process(v, '  ')
        } else {
          md += `${newPrefix}${v}\n`
        }
      })
    } else {
      md += `${prefix}${val}\n`
    }
  }
  process(value)
  return md
}
