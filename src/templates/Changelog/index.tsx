import { NextSeo } from 'next-seo'
import PageHeader from '@/components/PageHeader'
import { changelog } from '@/data/changelog'
import { getMessages, useLocale } from '@/i18n'
import { languageAlternates, pageUrl } from '@/lib/seo/alternates'
import { Content } from '@/templates/Privacy/styles'
import * as S from './styles'

export default function ChangelogTemplate() {
  const locale = useLocale()
  const messages = getMessages(locale)
  const t = messages.changelog
  const date = new Intl.DateTimeFormat(messages.lang, {
    dateStyle: 'long',
    timeZone: 'UTC'
  })

  return (
    <>
      <NextSeo
        title={`${t.title} | ${messages.siteName}`}
        description={t.description}
        canonical={pageUrl('/changelog', locale)}
        languageAlternates={languageAlternates('/changelog')}
      />
      <PageHeader>{t.title}</PageHeader>
      <Content>
        <p>{t.intro}</p>

        {changelog.map((release) => (
          <S.Release key={release.version} id={`v${release.version}`}>
            <h2>
              {release.version} · {release.title[locale]}
            </h2>
            <S.Meta>
              <time dateTime={release.date}>
                {date.format(new Date(release.date))}
              </time>
            </S.Meta>
            {(['added', 'improved', 'fixed'] as const).map((kind) =>
              release[kind]?.length ? (
                <div key={kind}>
                  <h3>{t[kind]}</h3>
                  <ul>
                    {release[kind].map((item) => (
                      <li key={item.pt}>{item[locale]}</li>
                    ))}
                  </ul>
                </div>
              ) : null
            )}
          </S.Release>
        ))}
      </Content>
    </>
  )
}
