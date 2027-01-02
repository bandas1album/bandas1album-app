import { NextSeo } from 'next-seo'
import PageHeader from '@/components/PageHeader'
import { ButtonFull } from '@/components/Buttons/ButtonFull'
import { setConsent, useConsent } from '@/lib/consent'
import { getMessages, useLocale } from '@/i18n'
import { languageAlternates, pageUrl } from '@/lib/seo/alternates'
import * as S from './styles'

export default function PrivacyTemplate() {
  const locale = useLocale()
  const t = getMessages(locale)
  const p = t.privacy
  const consent = useConsent()

  return (
    <>
      <NextSeo
        title={`${t.common.privacy} | ${t.siteName}`}
        description={p.description}
        canonical={pageUrl('/about/privacy', locale)}
        languageAlternates={languageAlternates('/about/privacy')}
      />
      <PageHeader>{t.common.privacy}</PageHeader>
      <S.Content>
        <p>{p.intro}</p>

        <h2>{p.browsingTitle}</h2>
        <p>{p.browsing}</p>

        <h2>{p.accountTitle}</h2>
        <p>{p.account}</p>

        <h2>{p.thirdPartyTitle}</h2>
        <p>{p.thirdParty}</p>
        <ul>
          {p.thirdPartyList.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p>{p.affiliate}</p>

        <h2>{p.rightsTitle}</h2>
        <p>
          {p.rights}{' '}
          <a
            href="https://instagram.com/bandas1album"
            target="_blank"
            rel="noopener noreferrer"
          >
            {p.instagram}
          </a>
          .
        </p>

        {consent ? (
          <>
            <h2>{p.choiceTitle}</h2>
            <p>{consent === 'accepted' ? p.accepted : p.rejected}</p>
            <ButtonFull
              type="button"
              label={p.change}
              onClick={() => setConsent(null)}
            />
          </>
        ) : null}
      </S.Content>
    </>
  )
}
