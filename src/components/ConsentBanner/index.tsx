import { useMessages } from '@/i18n'
import Link from 'next/link'
import { setConsent, useConsent } from '@/lib/consent'
import * as S from './styles'

export default function ConsentBanner() {
  const t = useMessages()
  const consent = useConsent()

  if (consent !== null) return null

  return (
    <S.Banner aria-label={t.consent.label}>
      <p>
        {t.consent.text}{' '}
        <Link href="/about/privacy">{t.consent.learnMore}</Link>
      </p>
      <S.Actions>
        <S.Choice type="button" onClick={() => setConsent('rejected')}>
          {t.consent.reject}
        </S.Choice>
        <S.Choice type="button" onClick={() => setConsent('accepted')}>
          {t.consent.accept}
        </S.Choice>
      </S.Actions>
    </S.Banner>
  )
}
