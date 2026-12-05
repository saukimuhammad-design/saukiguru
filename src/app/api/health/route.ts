import { NextResponse } from 'next/server'
import { isSupabaseConfigured } from '@/lib/supabase/config'

export const dynamic = 'force-dynamic'

export async function GET() {
  if (!isSupabaseConfigured) {
    return NextResponse.json(
      {
        status: 'unhealthy',
        database: 'not-configured',
        error: 'NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY belum diisi',
      },
      { status: 503 }
    )
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  try {
    // Cek auth service (selalu bisa diakses dengan anon/publishable key).
    const authRes = await fetch(`${url}/auth/v1/health`, {
      headers: { apikey: anonKey },
      cache: 'no-store',
    })

    if (!authRes.ok) {
      return NextResponse.json(
        { status: 'unhealthy', auth: 'disconnected', database: 'unknown' },
        { status: 503 }
      )
    }

    // Kalau service role key tersedia, verifikasi tabel utama benar-benar ada.
    let database = 'configured'
    if (serviceKey) {
      const dbRes = await fetch(`${url}/rest/v1/lessons?select=id&limit=1`, {
        headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
        cache: 'no-store',
      })
      database = dbRes.ok ? 'connected' : 'error'
      if (!dbRes.ok) {
        const detail = await dbRes.text().catch(() => '')
        return NextResponse.json(
          { status: 'unhealthy', auth: 'connected', database, error: detail.slice(0, 300) },
          { status: 503 }
        )
      }
    }

    return NextResponse.json({
      status: 'healthy',
      auth: 'connected',
      database,
      timestamp: new Date().toISOString(),
      version: process.env.npm_package_version || '0.1.0',
    })
  } catch (error) {
    return NextResponse.json(
      { status: 'unhealthy', error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 503 }
    )
  }
}
