"use client"

import { useEffect, useState } from "react"
import {
  EMPTY_SCHOOL_PROFILE,
  loadSchoolProfile,
  type SchoolProfile,
} from "@/lib/school-profile"

export function PrintSignature({
  teacherNameFallback,
}: {
  teacherNameFallback?: string | null
}) {
  const [profile, setProfile] = useState<SchoolProfile>(EMPTY_SCHOOL_PROFILE)
  const [dateStr, setDateStr] = useState("")

  useEffect(() => {
    setProfile(loadSchoolProfile())
    setDateStr(
      new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })
    )
  }, [])

  const teacherName = profile.teacherName || teacherNameFallback || "________________"
  const teacherNip = profile.teacherNip
  const principalName = profile.principalName || "________________"
  const principalNip = profile.principalNip
  const cityDate = `................, ${dateStr || "................"}`

  return (
    <div className="hidden print:mt-8 print:grid print:grid-cols-2 print:gap-8 print:text-[10px] print:text-slate-800">
      <div className="text-center">
        <p>Mengetahui,</p>
        <p>Kepala Sekolah</p>
        <div className="h-16" />
        <p className="font-semibold underline underline-offset-2">{principalName}</p>
        <p>{principalNip ? `NIP. ${principalNip}` : "NIP. -"}</p>
      </div>
      <div className="text-center">
        <p>{cityDate}</p>
        <p>Wali Kelas</p>
        <div className="h-16" />
        <p className="font-semibold underline underline-offset-2">{teacherName}</p>
        <p>{teacherNip ? `NIP. ${teacherNip}` : ""}</p>
      </div>
    </div>
  )
}
