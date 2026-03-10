// proxy.ts
import { auth } from './auth'
import { NextResponse } from 'next/server'

export default auth((req) => {
  const { nextUrl } = req
  const isLoggedIn  = !!req.auth
  const isLoginPage = nextUrl.pathname === '/login'
  const isAuthApi   = nextUrl.pathname.startsWith('/api/auth')

  if (isAuthApi) return NextResponse.next()

  if (isLoggedIn && isLoginPage) {
    return NextResponse.redirect(new URL('/', nextUrl))
  }

  if (!isLoggedIn && !isLoginPage) {
    return NextResponse.redirect(new URL('/login', nextUrl))
  }

  return NextResponse.next()
})

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.png$).*)'],
}