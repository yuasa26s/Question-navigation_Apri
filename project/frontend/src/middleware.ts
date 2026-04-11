import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const publicPaths = ['/login']

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // 1. パブリックなパス（または静的ファイル）かどうか判定
  const isPublic = publicPaths.some((path) => pathname.startsWith(path))

  // 2. パブリックでない（＝保護すべき）ページへのアクセス時
  // NOTE: 現状は Cookie の存在確認のみ。有効期限検証は Issue #30 で対応予定。
  if (!isPublic) {
    const accessToken = request.cookies.get('access_token')

    if (!accessToken) {
      // 未ログインならログイン画面へ
      const loginUrl = new URL('/login', request.url)
      return NextResponse.redirect(loginUrl)
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    // api, _next/static, _next/image, favicon.ico, public配下の画像などを除外
    '/((?!api|_next/static|_next/image|favicon.ico|images|.*\\..*).*)',
  ],
}
