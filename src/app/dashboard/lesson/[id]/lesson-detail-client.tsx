"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  Award,
  Book,
  Briefcase,
  CalendarDays,
  CalendarRange,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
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
  Search,
  Star,
  Trash2,
} from "lucide-react"
import { AppHeader } from "@/components/app-header"
import { Button } from "@/components/ui/button"
import {
  ALL_OUTPUT_TYPES,
  OUTPUT_DESCRIPTIONS,
  OUTPUT_GROUPS,
  cn,
  formatRelativeTime,
} from "@/lib/utils"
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

function outputIcon(icon: string | undefined) {
  return (icon && ICONS[icon as keyof typeof ICONS]) || FileText
}

function shortLabel(label: string | undefined): string {
  if (!label) return "Dokumen"
  return label.split(" (")[0]
}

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
  generateError?: string | null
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
  generateError,
}: LessonDetailClientProps) {
  const [query, setQuery] = useState("")

  const activeMeta = ALL_OUTPUT_TYPES.find((t) => t.value === activeOutput)
  const activeGroup = OUTPUT_GROUPS.find((g) =>
    (g.values as readonly string[]).includes(activeOutput)
  )
  const ActiveIcon = outputIcon(activeMeta?.icon)

  const totalCount = ALL_OUTPUT_TYPES.length
  const completedCount = ALL_OUTPUT_TYPES.filter((t) =>
    latestOutputs.has(t.value as OutputType)
  ).length
  const progress = Math.round((completedCount / totalCount) * 100)

  const normalizedQuery = query.trim().toLowerCase()
  const filteredGroups = useMemo(() => {
    return OUTPUT_GROUPS.map((group) => {
      const items = group.values
        .map((value) => {
          const meta = ALL_OUTPUT_TYPES.find((t) => t.value === value)
          const label = meta?.label ?? value
          const description = OUTPUT_DESCRIPTIONS[value] ?? ""
          const matches =
            !normalizedQuery ||
            label.toLowerCase().includes(normalizedQuery) ||
            description.toLowerCase().includes(normalizedQuery)
          return { value: value as OutputType, label, description, matches }
        })
        .filter((item) => item.matches)
      return { title: group.title, items }
    }).filter((group) => group.items.length > 0)
  }, [normalizedQuery])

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
            <span className="hidden items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600 sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-700" />
              {completedCount}/{totalCount} dokumen
            </span>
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
        <div className="grid gap-5 lg:grid-cols-[290px_minmax(0,1fr)]">
          <aside className="hidden lg:block">
            <div className="panel sticky top-4 flex max-h-[calc(100vh-2rem)] flex-col overflow-hidden">
              <div className="border-b border-slate-100 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                      Dokumen
                    </p>
                    <p className="text-sm font-semibold text-slate-900">
                      {completedCount} dari {totalCount} dibuat
                    </p>
                  </div>
                  <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-700">
                    {progress}%
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-blue-700 transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div className="relative mt-3">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Cari dokumen…"
                    aria-label="Cari dokumen"
                    className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <nav className="flex-1 overflow-y-auto p-2">
                {filteredGroups.map((group) => (
                  <div key={group.title} className="mb-2 last:mb-0">
                    <p className="px-2 py-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                      {group.title}
                    </p>
                    <ul className="space-y-0.5">
                      {group.items.map((item) => {
                        const meta = ALL_OUTPUT_TYPES.find((t) => t.value === item.value)
                        const Icon = outputIcon(meta?.icon)
                        const active = item.value === activeOutput
                        const saved = latestOutputs.get(item.value)

                        return (
                          <li key={item.value}>
                            <button
                              type="button"
                              onClick={() => setActiveOutput(item.value)}
                              title={item.description}
                              className={cn(
                                "group flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition",
                                active
                                  ? "bg-blue-50 font-semibold text-blue-800 ring-1 ring-inset ring-blue-200"
                                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                              )}
                            >
                              <span
                                className={cn(
                                  "grid h-7 w-7 shrink-0 place-items-center rounded-md border transition",
                                  active
                                    ? "border-blue-200 bg-white text-blue-700"
                                    : "border-slate-200 bg-white text-slate-500 group-hover:border-blue-200 group-hover:text-blue-700"
                                )}
                              >
                                <Icon className="h-3.5 w-3.5" />
                              </span>
                              <span className="min-w-0 flex-1 truncate">
                                {shortLabel(item.label)}
                              </span>
                              {saved ? (
                                <span className="flex shrink-0 items-center gap-1 text-[10px] font-semibold text-emerald-600">
                                  <CheckCircle2 className="h-3.5 w-3.5" />v{saved.version}
                                </span>
                              ) : (
                                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-slate-200" />
                              )}
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                ))}

                {filteredGroups.length === 0 && (
                  <p className="px-3 py-8 text-center text-sm text-slate-500">
                    Tidak ada dokumen yang cocok.
                  </p>
                )}
              </nav>
            </div>
          </aside>

          <div className="min-w-0">
            <div className="panel mb-4 p-3 lg:hidden">
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-600">
                  Dokumen {completedCount}/{totalCount}
                </span>
                <span className="font-bold text-blue-700">{progress}%</span>
              </div>
              <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-blue-700 transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <label htmlFor="document-select" className="sr-only">
                Pilih dokumen
              </label>
              <div className="relative">
                <select
                  id="document-select"
                  value={activeOutput}
                  onChange={(event) => setActiveOutput(event.target.value as OutputType)}
                  className="h-11 w-full appearance-none rounded-lg border border-slate-300 bg-white pl-3 pr-9 text-sm font-semibold text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  {OUTPUT_GROUPS.map((group) => (
                    <optgroup key={group.title} label={group.title}>
                      {group.values.map((value) => {
                        const meta = ALL_OUTPUT_TYPES.find((t) => t.value === value)
                        const saved = latestOutputs.has(value as OutputType)
                        return (
                          <option key={value} value={value}>
                            {shortLabel(meta?.label)} {saved ? "• sudah dibuat" : ""}
                          </option>
                        )
                      })}
                    </optgroup>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
              </div>
            </div>

            <div className="panel mb-4 p-4 sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-700">
                    <ActiveIcon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-bold leading-tight text-slate-900">
                        {activeMeta?.label ?? activeOutput}
                      </h2>
                      {currentOutput ? (
                        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                          Sudah dibuat
                        </span>
                      ) : (
                        <span className="rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-500">
                          Belum dibuat
                        </span>
                      )}
                    </div>
                    <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500 sm:text-sm">
                      {activeGroup?.title ?? "Dokumen"} •{" "}
                      {OUTPUT_DESCRIPTIONS[activeOutput] ?? "Dokumen perangkat ajar."}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {currentOutput && (
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                      Versi {currentOutput.version}
                    </span>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={onCopy}
                    disabled={!currentOutput}
                    className="gap-1.5"
                  >
                    <Copy className="h-4 w-4" />
                    <span className="hidden sm:inline">Copy JSON</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onExport("json")}
                    disabled={!currentOutput}
                    className="gap-1.5"
                  >
                    <Download className="h-4 w-4" />
                    <span className="hidden sm:inline">Export</span>
                  </Button>
                </div>
              </div>
            </div>

            <OutputRenderer
              key={`${activeOutput}-${currentOutput?.id ?? "empty"}`}
              outputType={activeOutput}
              output={currentOutput}
              onGenerate={() => onGenerate(activeOutput)}
              isGenerating={isGenerating}
              onSave={onSave}
              isSaving={isSaving}
              generateError={generateError}
            />
          </div>
        </div>
      </main>
    </div>
  )
}
