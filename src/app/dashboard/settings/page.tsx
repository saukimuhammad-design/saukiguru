"use client"

import { useEffect, useState } from "react"
import { Building2, CheckCircle2, Eye, EyeOff, KeyRound, ListChecks, Loader2, Save, Trash2, UserRound, Zap } from "lucide-react"
import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { useDashboardUser } from "@/components/dashboard/use-dashboard-user"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "@/hooks/use-toast"
import { AI_PROVIDERS, getAIProvider, normalizeAIConfig } from "@/lib/ai-providers"
import { clearAIConfig, loadAIConfig, saveAIConfig } from "@/lib/ai-config"
import {
  EMPTY_SCHOOL_PROFILE,
  clearSchoolProfile,
  loadSchoolProfile,
  saveSchoolProfile,
  type SchoolProfile,
} from "@/lib/school-profile"

type TestResult = { ok: boolean; message: string } | null

export default function SettingsPage() {
  const user = useDashboardUser()
  const [ready, setReady] = useState(false)
  const [provider, setProvider] = useState("openai")
  const [baseUrl, setBaseUrl] = useState("")
  const [apiKey, setApiKey] = useState("")
  const [model, setModel] = useState("")
  const [showKey, setShowKey] = useState(false)
  const [hasSaved, setHasSaved] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [isTesting, setIsTesting] = useState(false)
  const [testResult, setTestResult] = useState<TestResult>(null)
  const [models, setModels] = useState<string[]>([])
  const [modelsError, setModelsError] = useState("")
  const [isDetecting, setIsDetecting] = useState(false)
  const [profile, setProfile] = useState<SchoolProfile>(EMPTY_SCHOOL_PROFILE)
  const [profileSaved, setProfileSaved] = useState(false)
  const [isSavingProfile, setIsSavingProfile] = useState(false)

  useEffect(() => {
    const config = loadAIConfig()
    if (config) {
      setProvider(config.provider)
      setBaseUrl(config.baseUrl)
      setApiKey(config.apiKey)
      setModel(config.model)
      setHasSaved(true)
    } else {
      const preset = getAIProvider("openai")
      if (preset) {
        setBaseUrl(preset.baseUrl)
        setModel(preset.model)
      }
    }
    const storedProfile = loadSchoolProfile()
    setProfile(storedProfile)
    setProfileSaved(Object.values(storedProfile).some(Boolean))
    setReady(true)
  }, [])

  const activePreset = getAIProvider(provider)
  const apiKeyOptional = activePreset?.apiKeyOptional ?? provider === "custom"

  const handleProviderChange = (id: string) => {
    setProvider(id)
    setTestResult(null)
    setModels([])
    setModelsError("")
    const preset = getAIProvider(id)
    if (preset && preset.id !== "custom") {
      setBaseUrl(preset.baseUrl)
      setModel(preset.model)
    }
  }

  const handleDetectModels = async () => {
    setModelsError("")
    setModels([])

    if (!baseUrl.trim()) {
      setModelsError("Isi Base URL terlebih dahulu.")
      return
    }

    setIsDetecting(true)
    try {
      const res = await fetch("/api/ai/models", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ai: { provider, baseUrl, apiKey } }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        throw new Error(json.error || "Gagal mengambil daftar model.")
      }

      const list: string[] = Array.isArray(json.models) ? json.models : []
      setModels(list)

      if (list.length === 0) {
        setModelsError("Tidak ada model yang terdeteksi. Isi nama model secara manual.")
      } else if (!model.trim()) {
        setModel(list[0])
      }
    } catch (error) {
      setModelsError(
        error instanceof Error ? error.message : "Gagal mengambil daftar model."
      )
    } finally {
      setIsDetecting(false)
    }
  }

  const handleSave = () => {
    const config = normalizeAIConfig({ provider, baseUrl, apiKey, model })
    if (!config) {
      toast({
        title: "Belum lengkap",
        description: "Base URL dan model wajib diisi.",
        variant: "destructive",
      })
      return
    }

    if (!config.apiKey && !apiKeyOptional) {
      toast({
        title: "API key kosong",
        description: "Layanan ini memerlukan API key.",
        variant: "destructive",
      })
      return
    }

    setIsSaving(true)
    try {
      saveAIConfig(config)
      setHasSaved(true)
      toast({
        title: "Pengaturan disimpan",
        description: "Konfigurasi AI tersimpan di browser ini.",
        variant: "success",
      })
    } catch {
      toast({
        title: "Gagal menyimpan",
        description: "Browser menolak penyimpanan lokal. Periksa pengaturan privasi.",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleTest = async () => {
    setTestResult(null)

    if (!baseUrl.trim() || !model.trim()) {
      setTestResult({ ok: false, message: "Base URL dan model wajib diisi." })
      return
    }

    setIsTesting(true)
    try {
      const res = await fetch("/api/ai/test", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ai: { provider, baseUrl, apiKey, model } }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Koneksi ke layanan AI gagal.")
      }
      setTestResult({
        ok: true,
        message: `Berhasil terhubung. Model ${json.model}${
          json.reply ? ` membalas: "${json.reply}"` : ""
        }`,
      })
    } catch (error) {
      setTestResult({
        ok: false,
        message: error instanceof Error ? error.message : "Koneksi ke layanan AI gagal.",
      })
    } finally {
      setIsTesting(false)
    }
  }

  const handleClear = () => {
    clearAIConfig()
    setApiKey("")
    setHasSaved(false)
    setTestResult(null)
    setModels([])
    setModelsError("")
    toast({
      title: "Konfigurasi dihapus",
      description: "API key di browser ini sudah dihapus.",
      variant: "success",
    })
  }

  const handleSaveProfile = () => {
    setIsSavingProfile(true)
    try {
      const saved = saveSchoolProfile(profile)
      setProfile(saved)
      setProfileSaved(Object.values(saved).some(Boolean))
      toast({
        title: "Profil disimpan",
        description: "Identitas guru/sekolah tersimpan di browser ini.",
        variant: "success",
      })
    } catch {
      toast({
        title: "Gagal menyimpan profil",
        description: "Browser menolak penyimpanan lokal.",
        variant: "destructive",
      })
    } finally {
      setIsSavingProfile(false)
    }
  }

  const handleClearProfile = () => {
    clearSchoolProfile()
    setProfile(EMPTY_SCHOOL_PROFILE)
    setProfileSaved(false)
    toast({ title: "Profil dihapus", description: "Data identitas lokal dihapus.", variant: "success" })
  }

  const setProfileField = (key: keyof SchoolProfile, value: string) => {
    setProfile((prev) => ({ ...prev, [key]: value }))
  }

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFF]">
        <Loader2 className="h-8 w-8 animate-spin text-[#0B46C8]" />
      </div>
    )
  }

  return (
    <DashboardShell
      user={user}
      title="Pengaturan"
      subtitle="Atur identitas guru/sekolah dan koneksi layanan AI."
    >
      <div className="mx-auto w-full max-w-5xl space-y-5">
        <div className="mb-1">
          <h1 className="text-2xl font-bold text-slate-900">Pengaturan</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Simpan identitas guru/sekolah untuk kebutuhan administrasi, dan atur koneksi AI untuk fitur generate.
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle as="h2" className="flex items-center gap-2 text-base">
              <Building2 className="h-5 w-5 text-blue-700" />
              Identitas Guru & Sekolah
            </CardTitle>
            <CardDescription>
              Data ini disimpan di browser ini (localStorage) sebagai langkah awal adaptasi administrasi. Belum mengubah database/auth.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="teacherName">Nama Guru</Label>
                <Input id="teacherName" value={profile.teacherName} onChange={(e) => setProfileField("teacherName", e.target.value)} placeholder="Nama lengkap guru" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="teacherNip">NIP Guru (opsional)</Label>
                <Input id="teacherNip" value={profile.teacherNip} onChange={(e) => setProfileField("teacherNip", e.target.value)} placeholder="NIP guru" />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="schoolName">Nama Sekolah</Label>
                <Input id="schoolName" value={profile.schoolName} onChange={(e) => setProfileField("schoolName", e.target.value)} placeholder="Contoh: SDN 1 Contoh" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="academicYear">Tahun Ajaran</Label>
                <Input id="academicYear" value={profile.academicYear} onChange={(e) => setProfileField("academicYear", e.target.value)} placeholder="2025/2026" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="principalName">Nama Kepala Sekolah (opsional)</Label>
                <Input id="principalName" value={profile.principalName} onChange={(e) => setProfileField("principalName", e.target.value)} placeholder="Nama kepala sekolah" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="principalNip">NIP Kepala Sekolah (opsional)</Label>
                <Input id="principalNip" value={profile.principalNip} onChange={(e) => setProfileField("principalNip", e.target.value)} placeholder="NIP kepala sekolah" />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button onClick={handleSaveProfile} disabled={isSavingProfile} className="gap-1.5">
                {isSavingProfile ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Simpan Identitas
              </Button>
              {profileSaved ? (
                <Button variant="ghost" onClick={handleClearProfile} className="gap-1.5 text-red-600 hover:bg-red-50 hover:text-red-700">
                  <Trash2 className="h-4 w-4" />
                  Hapus Identitas
                </Button>
              ) : null}
              <span className="text-xs text-slate-500 inline-flex items-center gap-1.5">
                <UserRound className="h-3.5 w-3.5" />
                {profileSaved ? "Identitas lokal tersimpan" : "Belum ada identitas tersimpan"}
              </span>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
          <Card>
            <CardHeader>
              <CardTitle as="h2" className="flex items-center gap-2 text-base">
                <KeyRound className="h-5 w-5 text-blue-700" />
                Koneksi Layanan AI
              </CardTitle>
              <CardDescription>
                Isi detail endpoint dan API key. Pengaturan berlaku untuk browser ini.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="provider">Penyedia</Label>
                <select
                  id="provider"
                  value={provider}
                  onChange={(event) => handleProviderChange(event.target.value)}
                  className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                >
                  {AI_PROVIDERS.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
                {activePreset?.description ? (
                  <p className="text-xs text-slate-500">{activePreset.description}</p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="baseUrl">Base URL</Label>
                <Input
                  id="baseUrl"
                  value={baseUrl}
                  onChange={(event) => {
                    setBaseUrl(event.target.value)
                    setModels([])
                    setModelsError("")
                  }}
                  placeholder="https://api.openai.com/v1"
                  autoComplete="off"
                  spellCheck={false}
                />
                <p className="text-xs text-slate-500">
                  Harus diawali <code>http://</code> atau <code>https://</code>, biasanya
                  diakhiri <code>/v1</code>.
                </p>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="model">Model</Label>
                <div className="flex gap-2">
                  <Input
                    id="model"
                    value={model}
                    onChange={(event) => setModel(event.target.value)}
                    placeholder="gpt-4o-mini"
                    autoComplete="off"
                    spellCheck={false}
                    className="min-w-0 flex-1"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleDetectModels}
                    disabled={isDetecting}
                    className="shrink-0 gap-1.5"
                  >
                    {isDetecting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <ListChecks className="h-4 w-4" />
                    )}
                    Cek Model
                  </Button>
                </div>

                {models.length > 0 ? (
                  <select
                    value=""
                    onChange={(event) => {
                      if (event.target.value) setModel(event.target.value)
                    }}
                    className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100"
                    aria-label="Pilih model terdeteksi"
                  >
                    <option value="">Pilih dari {models.length} model terdeteksi…</option>
                    {models.map((id) => (
                      <option key={id} value={id}>
                        {id}
                      </option>
                    ))}
                  </select>
                ) : null}

                {modelsError ? (
                  <p className="text-xs text-red-600">{modelsError}</p>
                ) : (
                  <p className="text-xs text-slate-500">
                    Klik <strong>Cek Model</strong> untuk mengambil daftar model langsung
                    dari API key, atau isi nama model secara manual.
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="apiKey">
                  API Key {apiKeyOptional ? "(opsional)" : ""}
                </Label>
                <div className="relative">
                  <Input
                    id="apiKey"
                    type={showKey ? "text" : "password"}
                    value={apiKey}
                    onChange={(event) => {
                      setApiKey(event.target.value)
                      setModels([])
                      setModelsError("")
                    }}
                    placeholder={apiKeyOptional ? "Kosongkan bila tidak diperlukan" : "sk-..."}
                    autoComplete="off"
                    spellCheck={false}
                    className="pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey((value) => !value)}
                    className="absolute inset-y-0 right-0 grid w-10 place-items-center text-slate-500 hover:text-slate-700"
                    aria-label={showKey ? "Sembunyikan API key" : "Tampilkan API key"}
                  >
                    {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Button onClick={handleSave} disabled={isSaving} className="gap-1.5">
                  {isSaving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  Simpan
                </Button>
                <Button
                  variant="outline"
                  onClick={handleTest}
                  disabled={isTesting}
                  className="gap-1.5"
                >
                  {isTesting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Zap className="h-4 w-4" />
                  )}
                  Tes Koneksi
                </Button>
                {hasSaved ? (
                  <Button
                    variant="ghost"
                    onClick={handleClear}
                    className="gap-1.5 text-red-600 hover:bg-red-50 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                    Hapus
                  </Button>
                ) : null}
              </div>

              {testResult ? (
                <div
                  className={
                    testResult.ok
                      ? "flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
                      : "flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
                  }
                >
                  {testResult.ok ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  ) : (
                    <span className="mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full bg-red-600 text-[10px] font-bold text-white">
                      !
                    </span>
                  )}
                  <span>{testResult.message}</span>
                </div>
              ) : null}
            </CardContent>
          </Card>

          <div className="space-y-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle as="h2" className="text-sm">Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm text-slate-600">
                <p className="flex items-center gap-2">
                  <span
                    className={
                      hasSaved
                        ? "h-2 w-2 rounded-full bg-emerald-500"
                        : "h-2 w-2 rounded-full bg-amber-500"
                    }
                  />
                  {hasSaved ? "Sudah dikonfigurasi" : "Belum dikonfigurasi"}
                </p>
                <p className="text-xs text-slate-500">
                  API key disimpan di browser ini (localStorage) dan tidak disimpan di
                  database. Kirim ulang di perangkat lain bila diperlukan.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardTitle as="h2" className="text-sm">Tips</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-xs text-slate-600">
                <p>
                  Gunakan tombol <strong>Tes Koneksi</strong> sebelum membuat dokumen untuk
                  memastikan API key dan model sudah benar.
                </p>
                <p>
                  Untuk Ollama atau server lokal, API key boleh kosong dan Base URL biasanya{" "}
                  <code>http://localhost:11434/v1</code>.
                </p>
                <p>
                  Model harus mendukung mode JSON. Bila tidak, aplikasi otomatis mencoba
                  tanpa mode JSON.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardShell>
  )
}
