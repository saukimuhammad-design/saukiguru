"use client"

import { useEffect, useState } from "react"
import { Edit, Eye, Loader2, RefreshCw, Save, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/hooks/use-toast"
import { ALL_OUTPUT_TYPES, formatRelativeTime } from "@/lib/utils"
import { RenderedContent } from "./rendered-content"
import type { LessonOutput, OutputType } from "./page"

interface OutputRendererProps {
  outputType: OutputType
  output: LessonOutput | undefined
  onGenerate: () => void
  isGenerating: boolean
  onSave: (content: unknown) => void
  isSaving: boolean
}

export function OutputRenderer({
  outputType,
  output,
  onGenerate,
  isGenerating,
  onSave,
  isSaving,
}: OutputRendererProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [draft, setDraft] = useState("")
  const [error, setError] = useState("")

  const outputTypeInfo = ALL_OUTPUT_TYPES.find((t) => t.value === outputType)

  useEffect(() => {
    setIsEditing(false)
    setDraft("")
    setError("")
  }, [output?.id, outputType])

  if (!output) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-blue-50 text-blue-700">
            <Sparkles className="h-7 w-7" />
          </div>
          <h3 className="mb-1 text-lg font-bold text-slate-900">
            Belum ada {outputTypeInfo?.label}
          </h3>
          <p className="mb-4 text-sm text-slate-600">
            Klik tombol di bawah untuk membuat dengan AI.
          </p>
          <Button onClick={onGenerate} disabled={isGenerating} className="w-full gap-2 sm:w-auto">
            {isGenerating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Menghasilkan...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate {outputTypeInfo?.label}
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    )
  }

  const handleStartEdit = () => {
    setDraft(JSON.stringify(output.content, null, 2))
    setError("")
    setIsEditing(true)
  }

  const handleSave = () => {
    try {
      const parsed = JSON.parse(draft)
      setError("")
      onSave(parsed)
      setIsEditing(false)
    } catch {
      setError("JSON tidak valid. Periksa tanda kurung dan koma.")
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm text-slate-500">
          v{output.version} • diperbarui {formatRelativeTime(output.created_at)}
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {isEditing ? (
            <>
              <Button variant="outline" size="sm" onClick={() => setIsEditing(false)} className="gap-1">
                <Eye className="h-4 w-4" />
                Lihat Render
              </Button>
              <Button size="sm" onClick={handleSave} disabled={isSaving} className="gap-1">
                {isSaving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Simpan
              </Button>
            </>
          ) : (
            <>
              <Button variant="outline" size="sm" onClick={handleStartEdit} className="gap-1">
                <Edit className="h-4 w-4" />
                Edit JSON
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={onGenerate}
                disabled={isGenerating}
                className="gap-1"
              >
                {isGenerating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )}
                Generate Ulang
              </Button>
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </div>
      )}

      {isEditing ? (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Editor JSON</CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              className="h-[520px] font-mono text-xs leading-relaxed"
              spellCheck={false}
              placeholder="Edit JSON di sini..."
            />
          </CardContent>
        </Card>
      ) : (
        <RenderedContent content={output.content} outputType={outputType} />
      )}
    </div>
  )
}
