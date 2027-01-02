import type { AppProps } from 'next/app'
import Head from 'next/head'
import GlobalStyles from '@/styles/global'
import NextNProgress from 'nextjs-progressbar'

import { LocaleProvider, toLocale } from '@/i18n'
import { buildDefaultSeo } from '@/lib/seo/defaultSeo'
import { DefaultSeo } from 'next-seo'
import Tabs from '@/components/Tabs'
import { useRef, useState } from 'react'
import Analytics from '@/components/Analytics'
import ConsentBanner from '@/components/ConsentBanner'
import { useMainScrollRestoration } from '@/hooks/useMainScrollRestoration'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthUIProvider } from '@/contexts/AuthUIContext'
import { AuthProvider } from '@/contexts/AuthContext'
import { PlayerProvider } from '@/contexts/PlayerContext'
import { montserrat } from '@/lib/fonts'

export default function App({ Component, pageProps, router }: AppProps) {
  const locale = toLocale(router.locale)
  const [queryClient] = useState(() => new QueryClient())

  const mainRef = useRef<HTMLElement>(null)

  useMainScrollRestoration(mainRef)

  return (
    <div className={montserrat.className}>
      <Head>
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, interactive-widget=resizes-content"
        />
        <meta name="theme-color" content="#292556" />
      </Head>
      <Analytics />
      <DefaultSeo {...buildDefaultSeo(locale)} />
      <GlobalStyles />
      <LocaleProvider value={locale}>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <AuthUIProvider>
              <PlayerProvider>
                <main role="main" ref={mainRef}>
                  <NextNProgress
                    color="#a58a67"
                    startPosition={0.3}
                    stopDelayMs={200}
                    height={3}
                    showOnShallow={true}
                  />

                  <Component {...pageProps} />

                  <ConsentBanner />

                  <Tabs />
                </main>
              </PlayerProvider>
            </AuthUIProvider>
          </AuthProvider>
        </QueryClientProvider>
      </LocaleProvider>
    </div>
  )
}
