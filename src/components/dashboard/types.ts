export type DashboardUser = {
  name: string
  email: string
  initials: string
}

export type LessonOutputSummary = {
  id: string
  type: string
  version: number
  created_at?: string
}

export type LessonSummary = {
  id: string
  subject: string
  grade: string
  topic: string
  curriculum: string | null
  created_at: string
  lesson_outputs: LessonOutputSummary[]
}

export type ClassSummary = {
  id: string
  name: string
  grade: string
  subject: string | null
  semester?: string | null
  academic_year?: string | null
  created_at: string
  students?: { count: number }[] | { count: number } | null
}
