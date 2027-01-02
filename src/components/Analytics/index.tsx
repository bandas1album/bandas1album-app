import Script from 'next/script'
import { GA_TRACKING_ID } from '@/lib/gtag'
import { useConsent } from '@/lib/consent'

/**
 * Google Analytics, carregado só depois do aceite.
 *
 * O config conta a primeira página. As trocas de página são contadas pela
 * "medição otimizada" do GA4 (eventos de histórico): enviar page_view também
 * por aqui contaria cada visita duas vezes.
 */
export default function Analytics() {
  const accepted = useConsent() === 'accepted'

  if (!accepted) return null

  return (
    <>
      <Script
        strategy="afterInteractive"
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_TRACKING_ID}`}
      />
      <Script
        id="gtag-init"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            window.gtag = gtag;
            gtag('js', new Date());
            gtag('config', '${GA_TRACKING_ID}', {
              page_path: window.location.pathname,
            });
          `
        }}
      />
    </>
  )
}
