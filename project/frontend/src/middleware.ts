import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import * as jose from 'jose'
import { getBaseUrl } from '@/lib/utils/api'

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  const accessToken = request.cookies.get('access_token')?.value
  const refreshToken = request.cookies.get('refresh_token')?.value
  const csrfToken = request.cookies.get('csrftoken')?.value

  // --- 1. /login は特別扱い（ログイン済みならスキップ） ---
  if (pathname === '/login') {
    if (accessToken) {
      try {
        const payload = jose.decodeJwt(accessToken)
        const role = payload.role

        if (role === 'admin') {
          return NextResponse.redirect(new URL('/admin/dashboard', request.url))
        }
        if (role === 'member') {
          return NextResponse.redirect(new URL('/home', request.url))
        }
      } catch {
        // 壊れたトークン → Cookie 削除してログイン画面へ
        const res = NextResponse.next()
        res.cookies.delete('access_token')
        res.cookies.delete('refresh_token')
        return res
      }
    }

    // 未ログインならそのまま /login を表示
    return NextResponse.next()
  }

  // --- 2. 完全未認証 → /login ---
  if (!accessToken && !refreshToken) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // --- 3. Access Token の期限チェック ---
  let isAccessExpired = false

  if (accessToken) {
    try {
      const payload = jose.decodeJwt(accessToken)
      const now = Math.floor(Date.now() / 1000)
      if (payload.exp && payload.exp < now) isAccessExpired = true
    } catch {
      const res = NextResponse.redirect(new URL('/login', request.url))
      res.cookies.delete('access_token')
      res.cookies.delete('refresh_token')
      return res
    }
  } else {
    isAccessExpired = true
  }

  // --- 4. サイレントリフレッシュ ---
  if (isAccessExpired && refreshToken) {
    const baseUrl = getBaseUrl()
    try {
      const refreshRes = await fetch(`${baseUrl}/api/auth/refresh/`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'X-CSRFToken': csrfToken || '',
        },
      })

      if (refreshRes.ok) {
        const response = NextResponse.next()

        const setCookie = refreshRes.headers.get('set-cookie')
        if (setCookie) {
          const cookies = setCookie.split(',')
          cookies.forEach((c) => response.headers.append('set-cookie', c))
        }

        return response
      }
    } catch (e) {
      console.error('Middleware Refresh Error:', e)
    }

    return NextResponse.redirect(new URL('/login', request.url))
  }

  // --- 5. RBAC（個人ダッシュボード: member のみ） ---
  if (pathname.startsWith('/questions/dashboard')) {
    try {
      const payload = jose.decodeJwt(accessToken!)
      const role = payload.role as string

      if (role !== 'member') {
        return NextResponse.redirect(new URL('/404', request.url))
      }
    } catch {
      const res = NextResponse.redirect(new URL('/login', request.url))
      res.cookies.delete('access_token')
      return res
    }
  }

  // --- 6. RBAC（管理者ページ） ---
  if (pathname.startsWith('/admin') || pathname.startsWith('/payments')) {
    try {
      const payload = jose.decodeJwt(accessToken!)
      const role = payload.role as string

      if (role !== 'admin') {
        return NextResponse.redirect(new URL('/404', request.url))
      }
    } catch {
      const res = NextResponse.redirect(new URL('/login', request.url))
      res.cookies.delete('access_token')
      return res
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|login|debug|images|.*\\..*).*)',
  ],
}
