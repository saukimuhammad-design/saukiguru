export const SCHOOL_PROFILE_STORAGE_KEY = "guruapp.school-profile.v1"

export type SchoolProfile = {
  teacherName: string
  schoolName: string
  academicYear: string
  principalName: string
  principalNip: string
  teacherNip: string
}

export const EMPTY_SCHOOL_PROFILE: SchoolProfile = {
  teacherName: "",
  schoolName: "",
  academicYear: "",
  principalName: "",
  principalNip: "",
  teacherNip: "",
}

function clean(value: unknown): string {
  return typeof value === "string" ? value.trim() : ""
}

export function normalizeSchoolProfile(value: Partial<SchoolProfile> | null | undefined): SchoolProfile {
  return {
    teacherName: clean(value?.teacherName),
    schoolName: clean(value?.schoolName),
    academicYear: clean(value?.academicYear),
    principalName: clean(value?.principalName),
    principalNip: clean(value?.principalNip),
    teacherNip: clean(value?.teacherNip),
  }
}

export function loadSchoolProfile(): SchoolProfile {
  if (typeof window === "undefined") return EMPTY_SCHOOL_PROFILE
  try {
    const raw = window.localStorage.getItem(SCHOOL_PROFILE_STORAGE_KEY)
    if (!raw) return EMPTY_SCHOOL_PROFILE
    return normalizeSchoolProfile(JSON.parse(raw) as Partial<SchoolProfile>)
  } catch {
    return EMPTY_SCHOOL_PROFILE
  }
}

export function saveSchoolProfile(profile: SchoolProfile): SchoolProfile {
  const normalized = normalizeSchoolProfile(profile)
  if (typeof window !== "undefined") {
    window.localStorage.setItem(SCHOOL_PROFILE_STORAGE_KEY, JSON.stringify(normalized))
  }
  return normalized
}

export function clearSchoolProfile(): void {
  if (typeof window === "undefined") return
  window.localStorage.removeItem(SCHOOL_PROFILE_STORAGE_KEY)
}
