"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import type { DashboardUser } from "./types"

const DEFAULT_USER: DashboardUser = {
  name: "Guru",
  email: "",
  initials: "G",
}

export function useDashboardUser() {
  const [user, setUser] = useState<DashboardUser>(DEFAULT_USER)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => {
      const u = data.user
      if (!u) return
      const fullName =
        (u.user_metadata?.full_name as string | undefined) ||
        (u.user_metadata?.name as string | undefined) ||
        u.email?.split("@")[0] ||
        "Guru"
      const name = fullName.trim() || "Guru"
      const initials =
        name
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 2)
          .map((p) => p[0]?.toUpperCase())
          .join("") || "G"
      setUser({ name, email: u.email ?? "", initials })
    })
  }, [])

  return user
}
