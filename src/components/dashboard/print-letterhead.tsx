"use client"

import { useEffect, useState } from "react"
import {
  EMPTY_SCHOOL_PROFILE,
  loadSchoolProfile,
  type SchoolProfile,
} from "@/lib/school-profile"

/**
 * Kop surat/cetak untuk rekap administrasi kelas.
 * Hanya tampil saat print; mengambil identitas dari localStorage (fallback ke data kelas).
 */
export function PrintLetterhead({
  title = "Rekap Nilai Rapor",
  className,
  schoolNameFallback,
  academicYearFallback,
  teacherNameFallback,
}: {
  title?: string
  className: string
  schoolNameFallback?: string | null
  academicYearFallback?: string | null
  teacherNameFallback?: string | null
}) {
  const [profile, setProfile] = useState<SchoolProfile>(EMPTY_SCHOOL_PROFILE)

  useEffect(() => {
    setProfile(loadSchoolProfile())
  }, [])

  const schoolName = profile.schoolName || schoolNameFallback || "Sekolah"
  const academicYear = profile.academicYear || academicYearFallback || "-"
  const teacherName = profile.teacherName || teacherNameFallback || "-"

  return (
    <div className="hidden print:mb-4 print:block print:border-b-2 print:border-[#0A2670] print:pb-3">
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#0A2670]">
        {schoolName}
      </p>
      <p className="mt-1 text-[10px] text-slate-600">
        {title} • {className} • Tahun Ajaran {academicYear}
      </p>
      <p className="mt-1 text-[10px] text-slate-600">Wali Kelas: {teacherName}</p>
    </div>
  )
}
