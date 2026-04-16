import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import * as jose from 'jose'

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  const accessToken = request.cookies.get('access_token')?.value
  const refreshToken = request.cookies.get('refresh_token')?.value
  const csrfToken = request.cookies.get('csrftoken')?.value

  // 1. 完全未認証 → /login
  if (!accessToken && !refreshToken) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // 2. Access Token の期限チェック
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

  // 3. サイレントリフレッシュ
  if (isAccessExpired && refreshToken) {
    try {
      const refreshRes = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/auth/refresh/`,
        {
          method: 'POST',
          credentials: 'include',
          headers: {
            'X-CSRFToken': csrfToken || '',
          },
        },
      )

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

  // 4. RBAC（個人ダッシュボード: member のみ）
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

  // 5. RBAC（管理者ページ）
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
    '/((?!api|_next/static|_next/image|favicon.ico|images|.*\\..*|login).*)',
  ],
}
