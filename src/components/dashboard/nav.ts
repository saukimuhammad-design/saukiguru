import type { LucideIcon } from "lucide-react"
import {
  BarChart3,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  FileSpreadsheet,
  FileText,
  LayoutDashboard,
  School,
  Settings,
} from "lucide-react"

export type NavItem = {
  label: string
  href?: string
  icon: LucideIcon
  soon?: boolean
  match?: (pathname: string) => boolean
}

export type NavSection = {
  title?: string
  items: NavItem[]
}

/**
 * Struktur menu mengacu ke kebutuhan administrasi wali kelas/guru (referensi SIMWALAS),
 * tetapi hanya fitur yang nyata yang diberi tautan. Fitur belum ada ditandai "Segera hadir".
 */
export const NAV_SECTIONS: NavSection[] = [
  {
    title: "Menu Utama",
    items: [
      {
        label: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        match: (p) => p === "/dashboard",
      },
      {
        label: "Lesson / Bahan Ajar",
        href: "/dashboard/lessons",
        icon: FileText,
        match: (p) => p.startsWith("/dashboard/lessons") || p.startsWith("/dashboard/lesson/"),
      },
      {
        label: "Data Kelas",
        href: "/dashboard/classes",
        icon: School,
        match: (p) => p.startsWith("/dashboard/classes"),
      },
      {
        label: "Pengaturan",
        href: "/dashboard/settings",
        icon: Settings,
        match: (p) => p.startsWith("/dashboard/settings"),
      },
    ],
  },
  {
    title: "Administrasi (Segera hadir)",
    items: [
      { label: "Jadwal Pelajaran", icon: CalendarDays, soon: true },
      { label: "Presensi Harian", icon: ClipboardCheck, soon: true },
      { label: "Nilai & Asesmen", icon: BarChart3, soon: true },
      { label: "Jurnal Mengajar", icon: BookOpen, soon: true },
      { label: "Rapor & Leger", icon: FileSpreadsheet, soon: true },
    ],
  },
]
