"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "@/hooks/use-toast"
import { GraduationCap, Eye, EyeOff, Loader2, Mail, Lock, AlertCircle } from "lucide-react"
import { APP_NAME } from "@/lib/brand"

export default function LoginPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [nextPath, setNextPath] = useState("/dashboard")
  const [formData, setFormData] = useState({ email: "", password: "" })

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const next = params.get("next")
    if (next && next.startsWith("/")) setNextPath(next)
    if (params.get("registered")) setNotice("Akun berhasil dibuat. Silakan masuk.")
    if (params.get("reset")) setNotice("Password berhasil diperbarui. Silakan masuk kembali.")
    if (params.get("error")) setError("Tautan tidak valid atau sudah kedaluwarsa. Silakan coba lagi.")
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })
      const data = await res.json()

      if (!res.ok) throw new Error(data.error || "Login gagal")

      toast({ title: "Berhasil", description: "Selamat datang kembali!", variant: "success" })
      router.push(nextPath)
      router.refresh()
    } catch (err) {
      const message = err instanceof Error ? err.message : "Login gagal"
      setError(message)
      toast({ title: "Gagal masuk", description: message, variant: "destructive" })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="flex min-h-[100dvh] items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <Link
            href="/"
            className="grid h-14 w-14 place-items-center rounded-2xl bg-blue-700 text-white"
            aria-label="Kembali ke beranda"
          >
            <GraduationCap className="h-8 w-8" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Masuk ke {APP_NAME}</h1>
            <p className="mt-1 text-sm text-slate-600">
              Masuk untuk membuat dan mengelola perangkat ajar Anda.
            </p>
          </div>
        </div>

        {notice && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2.5 text-sm text-blue-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="guru@sekolah.sch.id"
                className="pl-10"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Password</Label>
              <Link
                href="/auth/forgot-password"
                className="text-sm font-medium text-blue-700 hover:underline"
              >
                Lupa password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="••••••••"
                className="pl-10 pr-10"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Memproses...
              </>
            ) : (
              "Masuk"
            )}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Belum punya akun?{" "}
          <Link href="/auth/signup" className="font-semibold text-blue-700 hover:underline">
            Daftar gratis
          </Link>
        </p>
      </div>
    </main>
  )
}
