"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Bell, ChevronDown, Clock3, LogOut, Menu, Search, Settings } from "lucide-react"
import type { DashboardUser } from "./types"

export function DashboardHeader({
  user,
  title,
  subtitle,
  searchValue = "",
  onSearchChange,
  onSearchSubmit,
  onOpenMenu,
}: {
  user: DashboardUser
  title: string
  subtitle?: string
  searchValue?: string
  onSearchChange?: (value: string) => void
  onSearchSubmit?: () => void
  onOpenMenu: () => void
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [now, setNow] = useState("")

  useEffect(() => {
    const tick = () => {
      const d = new Date()
      setNow(
        d.toLocaleString("id-ID", {
          weekday: "long",
          day: "2-digit",
          month: "long",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      )
    }
    tick()
    const id = window.setInterval(tick, 30_000)
    return () => window.clearInterval(id)
  }, [])

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" })
    router.push("/auth/login")
    router.refresh()
  }

  return (
    <header className="sticky top-0 z-30 border-b border-[#E6EBF5] bg-white/95 backdrop-blur print:hidden">
      <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMenu}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#E6EBF5] text-slate-600 hover:bg-slate-50 lg:hidden"
            aria-label="Buka menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <h1 className="truncate text-lg font-bold tracking-tight text-[#0A2670] sm:text-[22px]">
              {title}
            </h1>
            {subtitle && <p className="truncate text-xs text-slate-500 sm:text-sm">{subtitle}</p>}
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          {now && (
            <div className="hidden items-center gap-2 rounded-xl border border-[#E6EBF5] bg-[#F8FAFF] px-3 py-2 text-xs font-medium text-slate-600 xl:flex">
              <Clock3 className="h-3.5 w-3.5 text-[#0B46C8]" />
              <span className="whitespace-nowrap">{now}</span>
            </div>
          )}

          {onSearchChange && (
            <form
              className="hidden md:block"
              onSubmit={(e) => {
                e.preventDefault()
                onSearchSubmit?.()
              }}
            >
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  value={searchValue}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Cari lesson..."
                  className="h-10 w-[220px] rounded-xl border border-[#E6EBF5] bg-[#F8FAFF] pl-9 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#0B46C8] focus:ring-2 focus:ring-blue-100 lg:w-[280px]"
                />
              </div>
            </form>
          )}

          <button
            type="button"
            className="relative grid h-10 w-10 place-items-center rounded-xl border border-[#E6EBF5] bg-white text-slate-500 hover:bg-slate-50"
            aria-label="Notifikasi"
            title="Belum ada notifikasi"
          >
            <Bell className="h-[18px] w-[18px]" />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="flex items-center gap-2 rounded-xl border border-[#E6EBF5] bg-white px-1.5 py-1.5 pr-2.5 hover:bg-slate-50 sm:px-2"
              aria-haspopup="menu"
              aria-expanded={open}
            >
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#0B46C8] text-xs font-bold text-white">
                {user.initials}
              </span>
              <span className="hidden text-left sm:block">
                <span className="block max-w-[140px] truncate text-xs font-semibold text-[#0A2670]">
                  Hi, {user.name}
                </span>
                <span className="block max-w-[140px] truncate text-[10px] text-slate-500">Guru</span>
              </span>
              <ChevronDown className="hidden h-4 w-4 text-slate-400 sm:block" />
            </button>

            {open && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} aria-hidden="true" />
                <div className="absolute right-0 z-20 mt-2 w-52 rounded-xl border border-[#E6EBF5] bg-white p-1.5 shadow-lg">
                  <div className="px-3 py-2">
                    <p className="truncate text-sm font-semibold text-[#0A2670]">{user.name}</p>
                    <p className="truncate text-xs text-slate-500">{user.email}</p>
                  </div>
                  <div className="my-1 h-px bg-[#E6EBF5]" />
                  <Link
                    href="/dashboard/settings"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <Settings className="h-4 w-4 text-slate-500" />
                    Pengaturan
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Keluar
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Mobile search */}
      {onSearchChange && (
        <div className="border-t border-[#E6EBF5] px-4 py-2.5 md:hidden">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              onSearchSubmit?.()
            }}
          >
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={searchValue}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Cari lesson..."
                className="h-10 w-full rounded-xl border border-[#E6EBF5] bg-[#F8FAFF] pl-9 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#0B46C8] focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </form>
        </div>
      )}
    </header>
  )
}
