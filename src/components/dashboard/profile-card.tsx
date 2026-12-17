"use client"

import { useEffect, useState } from "react"
import { Mail, School, UserRound } from "lucide-react"
import { SCHOOL_NAME, SCHOOL_YEAR } from "@/lib/brand"
import { loadSchoolProfile, type SchoolProfile, EMPTY_SCHOOL_PROFILE } from "@/lib/school-profile"
import type { DashboardUser } from "./types"

export function ProfileCard({
  user,
  lessonCount,
  classCount,
}: {
  user: DashboardUser
  lessonCount: number
  classCount: number
}) {
  const [profile, setProfile] = useState<SchoolProfile>(EMPTY_SCHOOL_PROFILE)

  useEffect(() => {
    setProfile(loadSchoolProfile())
  }, [])

  const schoolName = profile.schoolName || SCHOOL_NAME
  const academicYear = profile.academicYear || SCHOOL_YEAR
  const teacherName = profile.teacherName || user.name

  // simple real progress: has name/email + has lesson + has class + has school identity
  const steps = [Boolean(user.email), lessonCount > 0, classCount > 0, Boolean(profile.schoolName || profile.teacherName)]
  const done = steps.filter(Boolean).length
  const progress = Math.round((done / steps.length) * 100)

  return (
    <div className="rounded-2xl border border-[#E6EBF5] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <h3 className="text-sm font-bold text-[#0A2670]">Profil Guru</h3>
      <div className="mt-4 flex items-center gap-3">
        <div className="grid h-14 w-14 place-items-center rounded-2xl bg-[#0B46C8] text-lg font-bold text-white">
          {user.initials}
        </div>
        <div className="min-w-0">
          <p className="truncate text-[15px] font-bold text-[#0A2670]">{teacherName}</p>
          <p className="truncate text-xs text-slate-500">Guru</p>
        </div>
      </div>

      <div className="mt-4 space-y-2.5 text-sm">
        <div className="flex items-start gap-2.5 text-slate-600">
          <Mail className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
          <span className="min-w-0 truncate">{user.email || "-"}</span>
        </div>
        <div className="flex items-start gap-2.5 text-slate-600">
          <School className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
          <span className="min-w-0">{schoolName}</span>
        </div>
        <div className="flex items-start gap-2.5 text-slate-600">
          <UserRound className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
          <span className="min-w-0">{academicYear}</span>
        </div>
      </div>

      <div className="mt-4 border-t border-[#E6EBF5] pt-4">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-slate-600">Kelengkapan awal</span>
          <span className="font-bold text-[#0B46C8]">{progress}%</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-[#0B46C8] transition-all"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
          {progress === 100
            ? "Akun siap digunakan. Identitas, lesson, dan kelas sudah terisi."
            : "Lengkapi identitas sekolah/guru, buat lesson, dan tambah kelas."}
        </p>
      </div>
    </div>
  )
}
