import Image from 'next/image'
import Link from 'next/link'
import {
  useGetInsights,
  type InsightsItem,
  type InsightsScope
} from '@/api/Insights/GetInsights'
import { buildTimeline, findPeakYear } from '@/utils/insights'
import * as S from './styles'

const formatNumber = (value: number) => value.toLocaleString('pt-BR')

type ChipsProps = {
  title: string
  items: (Omit<InsightsItem, 'slug'> & { slug?: string })[]
  path?: string
}

function Chips({ title, items, path }: ChipsProps) {
  if (!items.length) return null

  return (
    <section>
      <S.Title>{title}</S.Title>
      <S.Chips>
        {items.map((item) => (
          <li key={item.slug ?? item.title}>
            {path && item.slug ? (
              <S.ChipLink as={Link} href={`/${path}/${item.slug}`}>
                {item.title} <span>{item.count}</span>
              </S.ChipLink>
            ) : (
              <S.Chip>
                {item.title} <span>{item.count}</span>
              </S.Chip>
            )}
          </li>
        ))}
      </S.Chips>
    </section>
  )
}

export default function Insights({
  scope,
  opened
}: {
  scope: InsightsScope
  opened: boolean
}) {
  const { data, isError, refetch } = useGetInsights(scope, opened)
  const { category } = scope

  if (isError) {
    return (
      <S.Message>
        Não deu para carregar agora.{' '}
        <S.Retry type="button" onClick={() => void refetch()}>
          Tentar de novo
        </S.Retry>
      </S.Message>
    )
  }
  if (!data) return <S.Message role="status">Carregando…</S.Message>

  const bars = buildTimeline(data.years)
  const highest = Math.max(1, ...bars.map((bar) => bar.count))
  const peak = category ? findPeakYear(data.years) : null
  const { pearl } = data

  const stats: [string, string][] = [
    [formatNumber(data.albums), data.albums === 1 ? 'álbum' : 'álbuns'],
    [formatNumber(data.tracks), data.tracks === 1 ? 'faixa' : 'faixas']
  ]
  if (category !== 'country') {
    stats.push([
      formatNumber(data.countries_total),
      data.countries_total === 1 ? 'país' : 'países'
    ])
  }
  if (category !== 'genre') {
    stats.push([
      formatNumber(data.genres_total),
      data.genres_total === 1 ? 'gênero' : 'gêneros'
    ])
  }
  if (peak) stats.push([peak, 'ano com mais álbuns'])

  return (
    <S.Content>
      <S.Stats>
        {stats.map(([value, label]) => (
          <li key={label}>
            <strong>{value}</strong> {label}
          </li>
        ))}
      </S.Stats>
      <S.Grid>
        {bars.length ? (
          <section>
            <S.Title>
              {bars[0]?.title.startsWith('Anos')
                ? 'Álbuns por década'
                : 'Álbuns por ano'}
            </S.Title>
            <S.Bars>
              {bars.map((bar) => {
                const content = (
                  <>
                    <span>{bar.count || ''}</span>
                    <i
                      style={{
                        height: Math.max(2, (bar.count / highest) * 56)
                      }}
                    />
                    <span>{bar.label}</span>
                  </>
                )
                const label = `${bar.title}: ${bar.count}`
                return (
                  <li key={bar.title}>
                    {bar.href ? (
                      <Link href={bar.href} aria-label={label} title={label}>
                        {content}
                      </Link>
                    ) : (
                      <div role="img" aria-label={label} title={label}>
                        {content}
                      </div>
                    )}
                  </li>
                )
              })}
            </S.Bars>
          </section>
        ) : null}
        {pearl ? (
          <section>
            <S.Title>Pérola do dia</S.Title>
            <S.Pearl as={Link} href={`/album/${pearl.slug}`}>
              {pearl.cover ? (
                <Image src={pearl.cover} alt="" width={80} height={80} />
              ) : null}
              <span>
                <strong>{pearl.title}</strong>
                <span>{pearl.artist}</span>
                <small>
                  {[pearl.year, pearl.country, pearl.genres[0]]
                    .filter(Boolean)
                    .join(', ')}
                </small>
              </span>
            </S.Pearl>
          </section>
        ) : null}
        <Chips
          title={
            category === 'genre' ? 'Aparece junto com' : 'Gêneros mais comuns'
          }
          items={data.genres}
          path="genre"
        />
        {category ? (
          <Chips title="De onde vem" items={data.countries} path="country" />
        ) : null}
        <Chips title="Gravadoras" items={data.labels} />
        <Chips title="Anos vizinhos" items={data.neighbors} path="year" />
      </S.Grid>
    </S.Content>
  )
}
