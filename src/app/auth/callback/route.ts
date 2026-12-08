import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const url = new URL(request.url)
  const code = url.searchParams.get('code')
  const tokenHash = url.searchParams.get('token_hash')
  const type = url.searchParams.get('type')
  const next = url.searchParams.get('next') || '/dashboard'
  const errorDescription = url.searchParams.get('error_description')

  if (errorDescription) {
    return NextResponse.redirect(
      new URL(`/auth/login?error=${encodeURIComponent(errorDescription)}`, url.origin)
    )
  }

  if (code || (tokenHash && type)) {
    const supabase = await createClient()
    const { error } = code
      ? await supabase.auth.exchangeCodeForSession(code)
      : await supabase.auth.verifyOtp({
          token_hash: tokenHash!,
          type: type as 'signup' | 'email' | 'recovery' | 'invite' | 'email_change',
        })

    if (!error) {
      return NextResponse.redirect(new URL(next.startsWith('/') ? next : '/dashboard', url.origin))
    }
  }

  return NextResponse.redirect(new URL('/auth/login?error=authentication', url.origin))
}
