"use client"

import Link from "next/link"
import {
  ArrowLeft,
  Award,
  Book,
  Briefcase,
  CalendarDays,
  CalendarRange,
  CheckSquare,
  Clipboard,
  ClipboardList,
  Copy,
  Download,
  FileCheck,
  FileText,
  Folder,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  List,
  Loader2,
  Presentation,
  RotateCcw,
  Route,
  Star,
  Trash2,
} from "lucide-react"
import { AppHeader } from "@/components/app-header"
import { Button } from "@/components/ui/button"
import { ALL_OUTPUT_TYPES, OUTPUT_GROUPS, cn, formatRelativeTime } from "@/lib/utils"
import { OutputRenderer } from "./output-renderer"
import type { Lesson, LessonOutput, OutputType } from "./page"

const ICONS = {
  "file-text": FileText,
  presentation: Presentation,
  "help-circle": HelpCircle,
  clipboard: Clipboard,
  "check-square": CheckSquare,
  image: ImageIcon,
  "rotate-ccw": RotateCcw,
  star: Star,
  list: List,
  route: Route,
  "calendar-range": CalendarRange,
  "calendar-days": CalendarDays,
  layers: Layers,
  book: Book,
  "clipboard-list": ClipboardList,
  "file-check": FileCheck,
  award: Award,
  briefcase: Briefcase,
  folder: Folder,
} as const

interface LessonDetailClientProps {
  lesson: Lesson
  activeOutput: OutputType
  setActiveOutput: (value: OutputType) => void
  latestOutputs: Map<OutputType, LessonOutput>
  currentOutput: LessonOutput | undefined
  onGenerate: (type: OutputType) => void
  isGenerating: boolean
  onSave: (content: unknown) => void
  isSaving: boolean
  onDelete: () => void
  isDeleting: boolean
  onExport: (format: "json" | "md") => void
  onCopy: () => void
}

export function LessonDetailClient({
  lesson,
  activeOutput,
  setActiveOutput,
  latestOutputs,
  currentOutput,
  onGenerate,
  isGenerating,
  onSave,
  isSaving,
  onDelete,
  isDeleting,
  onExport,
  onCopy,
}: LessonDetailClientProps) {
  const activeMeta = ALL_OUTPUT_TYPES.find((t) => t.value === activeOutput)
  const activeGroup = OUTPUT_GROUPS.find((g) =>
    (g.values as readonly string[]).includes(activeOutput)
  )

  return (
    <div className="min-h-screen bg-slate-50">
      <AppHeader />

      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/dashboard/lessons"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-100"
              aria-label="Kembali ke daftar lesson"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="min-w-0">
              <h1 className="truncate text-lg font-bold text-slate-900 sm:text-xl">
                {lesson.topic}
              </h1>
              <p className="truncate text-xs text-slate-500 sm:text-sm">
                {lesson.subject} • {lesson.grade}
                {lesson.semester ? ` • ${lesson.semester}` : ""}
                {lesson.academic_year ? ` • ${lesson.academic_year}` : ""}
                {lesson.curriculum ? ` • ${lesson.curriculum.toUpperCase()}` : ""} •{" "}
                {formatRelativeTime(lesson.created_at)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onCopy} className="gap-1">
              <Copy className="h-4 w-4" />
              <span className="hidden sm:inline">Copy JSON</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onExport("json")}
              className="gap-1"
              disabled={!currentOutput}
            >
              <Download className="h-4 w-4" />
              <span className="hidden sm:inline">Export</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={onDelete}
              disabled={isDeleting}
              className="text-red-600 hover:bg-red-50 hover:text-red-700"
              aria-label="Hapus lesson"
            >
              {isDeleting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      </div>

      <main className="mx-auto w-full max-w-6xl px-4 py-5 sm:py-6">
        <div className="panel mb-4 space-y-3 p-3">
          {OUTPUT_GROUPS.map((group) => (
            <div key={group.title}>
              <p className="mb-1.5 text-[11px] font-bold uppercase tracking-widest text-slate-500">
                {group.title}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {group.values.map((value) => {
                  const meta = ALL_OUTPUT_TYPES.find((t) => t.value === value)
                  const Icon = meta ? ICONS[meta.icon as keyof typeof ICONS] ?? FileText : FileText
                  const active = value === activeOutput
                  const hasOutput = latestOutputs.has(value as OutputType)
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setActiveOutput(value as OutputType)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition",
                        active
                          ? "border-blue-700 bg-blue-700 text-white"
                          : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50"
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {meta?.label.split(" (")[0] ?? value}
                      {hasOutput && (
                        <span
                          className={cn(
                            "h-1.5 w-1.5 rounded-full",
                            active ? "bg-white" : "bg-blue-700"
                          )}
                        />
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {activeMeta?.label ?? activeOutput}
            </h2>
            <p className="text-xs text-slate-500">
              {activeGroup?.title ?? "Dokumen"} •{" "}
              {currentOutput ? "sudah dibuat" : "belum dibuat"}
            </p>
          </div>
          {currentOutput && (
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
              Versi {currentOutput.version}
            </span>
          )}
        </div>

        <OutputRenderer
          key={`${activeOutput}-${currentOutput?.id ?? "empty"}`}
          outputType={activeOutput}
          output={currentOutput}
          onGenerate={() => onGenerate(activeOutput)}
          isGenerating={isGenerating}
          onSave={onSave}
          isSaving={isSaving}
        />
      </main>
    </div>
  )
}
