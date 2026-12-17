import Link from "next/link"
import { ArrowRight, BookOpen, Clock } from "lucide-react"
import { formatRelativeTime } from "@/lib/utils"
import type { LessonSummary } from "./types"

export function RecentLessonsCard({ lessons }: { lessons: LessonSummary[] }) {
  return (
    <div className="rounded-2xl border border-[#E6EBF5] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-bold text-[#0A2670]">Lesson Terbaru</h3>
        <Link
          href="/dashboard/lessons"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B46C8] hover:underline"
        >
          Lihat semua <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {lessons.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-[#d7deea] bg-[#F8FAFF] px-4 py-6 text-center">
          <p className="text-sm font-medium text-slate-600">Belum ada lesson.</p>
          <p className="mt-1 text-xs text-slate-500">Lesson yang Anda buat akan muncul di sini.</p>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {lessons.map((lesson) => {
            const outputCount = lesson.lesson_outputs?.length ?? 0
            return (
              <Link
                key={lesson.id}
                href={`/dashboard/lesson/${lesson.id}`}
                className="flex items-start gap-3 rounded-xl border border-[#EEF2F8] p-3 transition hover:border-[#bfd3ff] hover:bg-[#F8FAFF]"
              >
                <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-blue-50 text-[#0B46C8]">
                  <BookOpen className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[#0A2670]">{lesson.topic}</p>
                  <p className="truncate text-[11px] text-slate-500">
                    {lesson.subject} • {lesson.grade}
                  </p>
                  <div className="mt-1.5 flex items-center gap-2 text-[10px] text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatRelativeTime(lesson.created_at)}
                    </span>
                  </div>
                </div>
                <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                  {outputCount} dok.
                </span>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
