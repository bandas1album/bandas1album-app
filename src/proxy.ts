import { NextResponse, type NextRequest } from 'next/server'
import { HOME_VARIANTS } from '@/lib/homeShuffle'

/** Entrega uma das versões da home. O endereço continua sendo `/`. */
export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone()
  if (url.pathname !== '/') return NextResponse.next()

  url.pathname = `/shuffle/${Math.floor(Math.random() * HOME_VARIANTS)}`
  return NextResponse.rewrite(url)
}

export const config = { matcher: '/' }
