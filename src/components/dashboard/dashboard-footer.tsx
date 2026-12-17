import { Globe, MapPin } from "lucide-react"
import { APP_NAME, SCHOOL_NAME } from "@/lib/brand"

export function DashboardFooter() {
  const year = new Date().getFullYear()
  const domain = "guru.sekolahkupunya.my.id"

  return (
    <footer className="mt-auto border-t border-[#1a4fb8] bg-[#0B46C8] px-4 py-4 text-white sm:px-6 print:hidden">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-blue-100">
          <span className="inline-flex items-center gap-1.5">
            <Globe className="h-3.5 w-3.5" />
            {domain}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5" />
            {SCHOOL_NAME}
          </span>
        </div>
        <p className="text-xs text-blue-100">
          &copy; {year} {APP_NAME}. Hak cipta dilindungi.
        </p>
      </div>
    </footer>
  )
}
