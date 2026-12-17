"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { GraduationCap, LogOut, Sparkles, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { APP_NAME, SCHOOL_NAME } from "@/lib/brand"
import { NAV_SECTIONS } from "./nav"

export function SidebarNav({
  mobileOpen,
  onMobileClose,
}: {
  mobileOpen: boolean
  onMobileClose: () => void
}) {
  const pathname = usePathname()
  const router = useRouter()

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" })
    router.push("/auth/login")
    router.refresh()
  }

  const content = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-3 px-5 py-5">
        <Link href="/dashboard" className="flex items-center gap-3" onClick={onMobileClose}>
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#0B46C8] text-white shadow-sm">
            <GraduationCap className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-[15px] font-bold tracking-tight text-[#0A2670]">{APP_NAME}</p>
            <p className="truncate text-[11px] font-medium text-slate-500">Portal Guru</p>
          </div>
        </Link>
        <button
          type="button"
          onClick={onMobileClose}
          className="grid h-9 w-9 place-items-center rounded-lg border border-[#E6EBF5] text-slate-500 hover:bg-slate-50 lg:hidden"
          aria-label="Tutup menu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-4">
        {NAV_SECTIONS.map((section, idx) => (
          <div key={section.title ?? idx} className={idx > 0 ? "mt-5" : ""}>
            {section.title && (
              <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
                {section.title}
              </p>
            )}
            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon
                const active = item.href
                  ? item.match
                    ? item.match(pathname)
                    : pathname === item.href
                  : false

                if (item.soon || !item.href) {
                  return (
                    <div
                      key={item.label}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400"
                      title="Segera hadir"
                    >
                      <Icon className="h-[18px] w-[18px] shrink-0" />
                      <span className="truncate">{item.label}</span>
                      <span className="ml-auto rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-semibold text-slate-500">
                        Segera
                      </span>
                    </div>
                  )
                }

                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={onMobileClose}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
                      active
                        ? "bg-[#0B46C8] text-white shadow-[0_8px_18px_-10px_rgba(11,70,200,0.8)]"
                        : "text-slate-600 hover:bg-[#F3F7FF] hover:text-[#0A2670]"
                    )}
                  >
                    <Icon className="h-[18px] w-[18px] shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                )
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="px-4 pb-4">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0B46C8] to-[#1a5ae8] p-4 text-white">
          <div className="pointer-events-none absolute -right-4 -top-4 h-20 w-20 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-6 -left-2 h-16 w-16 rounded-full bg-white/10" />
          <div className="relative">
            <div className="mb-2 grid h-9 w-9 place-items-center rounded-lg bg-white/15">
              <Sparkles className="h-4 w-4" />
            </div>
            <p className="text-sm font-bold leading-snug">Rencanakan. Ajar. Evaluasi.</p>
            <p className="mt-1 text-[11px] leading-relaxed text-blue-100">
              Kelola bahan ajar dan kelas Anda dalam satu tempat.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="mt-3 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-red-50 hover:text-red-600"
        >
          <LogOut className="h-[18px] w-[18px]" />
          Keluar
        </button>
        <p className="mt-3 px-1 text-[10px] leading-relaxed text-slate-400">{SCHOOL_NAME}</p>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop */}
      <aside className="hidden w-[250px] shrink-0 border-r border-[#E6EBF5] bg-white lg:flex lg:flex-col print:hidden">
        {content}
      </aside>

      {/* Mobile drawer */}
      <div className={cn("fixed inset-0 z-50 lg:hidden print:hidden", mobileOpen ? "" : "pointer-events-none")}>
        <div
          className={cn(
            "absolute inset-0 bg-slate-900/35 transition-opacity",
            mobileOpen ? "opacity-100" : "opacity-0"
          )}
          onClick={onMobileClose}
          aria-hidden="true"
        />
        <aside
          className={cn(
            "absolute inset-y-0 left-0 flex w-[280px] max-w-[85vw] flex-col border-r border-[#E6EBF5] bg-white shadow-xl transition-transform duration-200",
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          {content}
        </aside>
      </div>
    </>
  )
}
