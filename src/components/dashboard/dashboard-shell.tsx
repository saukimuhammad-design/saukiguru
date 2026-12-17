"use client"

import { useState } from "react"
import { SidebarNav } from "./sidebar-nav"
import { DashboardHeader } from "./dashboard-header"
import { DashboardFooter } from "./dashboard-footer"
import type { DashboardUser } from "./types"

export function DashboardShell({
  user,
  title,
  subtitle,
  searchValue,
  onSearchChange,
  onSearchSubmit,
  children,
}: {
  user: DashboardUser
  title: string
  subtitle?: string
  searchValue?: string
  onSearchChange?: (value: string) => void
  onSearchSubmit?: () => void
  children: React.ReactNode
}) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <div className="min-h-screen bg-[#F8FAFF]">
      <div className="mx-auto flex min-h-screen w-full max-w-[1680px]">
        <SidebarNav mobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} />

        <div className="flex min-w-0 flex-1 flex-col">
          <DashboardHeader
            user={user}
            title={title}
            subtitle={subtitle}
            searchValue={searchValue}
            onSearchChange={onSearchChange}
            onSearchSubmit={onSearchSubmit}
            onOpenMenu={() => setMobileOpen(true)}
          />

          <main className="flex-1 px-4 py-4 sm:px-6 sm:py-6">{children}</main>

          <DashboardFooter />
        </div>
      </div>
    </div>
  )
}
