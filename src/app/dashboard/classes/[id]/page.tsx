"use client"

import { useParams, useRouter } from "next/navigation"
import { useQuery } from "@tanstack/react-query"
import Link from "next/link"
import { ArrowLeft, Loader2 } from "lucide-react"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { useDashboardUser } from "@/components/dashboard/use-dashboard-user"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { friendlyDbError } from "@/lib/utils"
import { ClassWorkspace } from "./class-workspace"

export interface StudentRow {
  id: string
  class_id: string
  name: string
  nisn: string | null
  gender: "L" | "P" | null
  created_at: string
}

export interface ClassDetail {
  id: string
  name: string
  grade: string
  subject: string | null
  semester: string | null
  academic_year: string | null
  homeroom: string | null
  school_name: string | null
  students: StudentRow[]
}

export default function ClassDetailPage() {
  const params = useParams()
  const router = useRouter()
  const classId = params.id as string
  const user = useDashboardUser()

  const classQuery = useQuery<{ class: ClassDetail }>({
    queryKey: ["class", classId],
    queryFn: async () => {
      const res = await fetch(`/api/classes/${classId}`)
      if (res.status === 401) {
        router.replace(`/auth/login?next=/dashboard/classes/${classId}`)
        throw new Error("Sesi berakhir")
      }
      if (!res.ok) {
        const json = await res.json().catch(() => ({}))
        throw new Error(friendlyDbError(json.error || "Kelas tidak ditemukan"))
      }
      return res.json() as Promise<{ class: ClassDetail }>
    },
    enabled: !!classId,
  })

  if (classQuery.isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFF]">
        <Loader2 className="h-8 w-8 animate-spin text-[#0B46C8]" />
      </div>
    )
  }

  if (classQuery.isError || !classQuery.data) {
    return (
      <DashboardShell user={user} title="Data Kelas" subtitle="Kelas tidak ditemukan">
        <div className="flex items-center justify-center px-4 py-20">
          <Card className="w-full max-w-md">
            <CardContent className="py-10 text-center">
              <p className="mb-4 text-sm text-red-700">
                {classQuery.error instanceof Error
                  ? classQuery.error.message
                  : "Kelas tidak ditemukan"}
              </p>
              <Button asChild className="bg-[#0B46C8] hover:bg-[#093aab]">
                <Link href="/dashboard/classes">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Kembali ke Data Kelas
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </DashboardShell>
    )
  }

  return <ClassWorkspace classData={classQuery.data.class} />
}
