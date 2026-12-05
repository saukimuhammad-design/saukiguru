"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { BookOpen, LogOut, Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { APP_NAME } from "@/lib/brand"

const NAV_ITEMS = [
  { href: "/dashboard", label: "Buat Bahan Ajar" },
  { href: "/dashboard/lessons", label: "Lesson Saya" },
  { href: "/dashboard/classes", label: "Data Kelas" },
]

export function AppHeader() {
  const pathname = usePathname()
  const router = useRouter()

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" })
    router.push("/auth/login")
    router.refresh()
  }

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4">
        <Link href="/dashboard" className="flex items-center gap-2 font-bold text-lg text-slate-900">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-50 text-blue-700">
            <BookOpen className="h-5 w-5" />
          </span>
          <span>{APP_NAME}</span>
        </Link>

        <nav className="flex items-center gap-1 sm:gap-2" aria-label="Navigasi utama">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "inline-flex min-h-9 items-center rounded-lg px-3 text-sm font-semibold transition",
                  active
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                {item.label}
              </Link>
            )
          })}
          <Link
            href="/dashboard/settings"
            aria-label="Pengaturan AI"
            className={cn(
              "inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold transition",
              pathname.startsWith("/dashboard/settings")
                ? "bg-blue-50 text-blue-700"
                : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            )}
          >
            <Settings className="h-4 w-4" />
            <span className="hidden sm:inline">Pengaturan</span>
          </Link>
          <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-1 text-slate-600">
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Keluar</span>
          </Button>
        </nav>
      </div>
    </header>
  )
}
