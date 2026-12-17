import type { LucideIcon } from "lucide-react"
import {
  BookOpen,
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

export const NAV_SECTIONS: NavSection[] = [
  {
    items: [
      {
        label: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        match: (p) => p === "/dashboard",
      },
      {
        label: "Lesson Saya",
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
    title: "Segera hadir",
    items: [
      { label: "Analisis", icon: BookOpen, soon: true },
      { label: "Profil Guru", icon: Settings, soon: true },
    ],
  },
]
