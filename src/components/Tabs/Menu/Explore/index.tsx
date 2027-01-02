import Link from 'next/link'
import { useRouter } from 'next/router'
import { useMemo, useState } from 'react'
import {
  useGetMenuFacet,
  type MenuFacet,
  type MenuFacetType
} from '@/api/Menu/GetMenuFacet'
import { groupByDecade, sortByCount } from '@/utils/menuFacets'
import {
  ChipButton,
  ChipLink,
  ChipList,
  ExploreBox,
  ExploreMessage,
  ExploreTab,
  ExploreTabs,
  TextButton
} from './styles'

const TABS: { type: MenuFacetType; label: string }[] = [
  { type: 'genre', label: 'Gênero' },
  { type: 'country', label: 'País' },
  { type: 'released', label: 'Década' }
]

const INITIAL_ITEMS = 8

type FacetLinksProps = {
  items: MenuFacet[]
  category: 'genre' | 'country' | 'year'
}

function FacetLinks({ items, category }: FacetLinksProps) {
  const { asPath } = useRouter()
  const current = asPath.split(/[?#]/)[0]

  return (
    <>
      {items.map((item) => {
        const href = `/${category}/${item.slug}`
        return (
          <li key={item.slug}>
            <ChipLink
              as={Link}
              prefetch={false}
              href={href}
              aria-current={current === href ? 'page' : undefined}
            >
              {item.title} <span>{item.count}</span>
            </ChipLink>
          </li>
        )
      })}
    </>
  )
}

function Terms({
  items,
  category
}: {
  items: MenuFacet[]
  category: 'genre' | 'country'
}) {
  const [showAll, setShowAll] = useState(false)
  const sorted = useMemo(() => sortByCount(items), [items])

  return (
    <ChipList>
      <FacetLinks
        items={showAll ? sorted : sorted.slice(0, INITIAL_ITEMS)}
        category={category}
      />
      {sorted.length > INITIAL_ITEMS && (
        <li>
          <TextButton
            type="button"
            aria-expanded={showAll}
            onClick={() => setShowAll((prev) => !prev)}
          >
            {showAll ? 'Ver menos' : `Ver todos (${sorted.length})`}
          </TextButton>
        </li>
      )}
    </ChipList>
  )
}

function Decades({ items }: { items: MenuFacet[] }) {
  const decades = useMemo(() => groupByDecade(items), [items])
  const [selected, setSelected] = useState<number | null>(null)

  if (!decades.length) return null

  // Começa na década com mais álbuns.
  const active =
    decades.find((decade) => decade.start === selected) ??
    decades.reduce((a, b) => (b.count > a.count ? b : a))

  return (
    <>
      <ChipList aria-label="Décadas">
        {decades.map((decade) => (
          <li key={decade.start}>
            <ChipButton
              type="button"
              aria-pressed={decade === active}
              onClick={() => setSelected(decade.start)}
            >
              {decade.label} <span>{decade.count}</span>
            </ChipButton>
          </li>
        ))}
      </ChipList>
      <ChipList $divided aria-label={`Anos da década: ${active.label}`}>
        <FacetLinks items={active.years} category="year" />
      </ChipList>
    </>
  )
}

export default function Explore({ opened }: { opened: boolean }) {
  const [type, setType] = useState<MenuFacetType>('genre')
  // Só busca com o menu aberto, e apenas a aba escolhida.
  const { data, isError, refetch } = useGetMenuFacet(type, opened)

  return (
    <ExploreBox>
      <ExploreTabs role="group" aria-label="Explorar por">
        {TABS.map((tab) => (
          <ExploreTab
            key={tab.type}
            type="button"
            aria-pressed={type === tab.type}
            onClick={() => setType(tab.type)}
          >
            {tab.label}
          </ExploreTab>
        ))}
      </ExploreTabs>

      {data ? (
        type === 'released' ? (
          <Decades items={data} />
        ) : (
          <Terms key={type} items={data} category={type} />
        )
      ) : (
        <ExploreMessage aria-live="polite">
          {isError ? (
            <>
              Não foi possível carregar.{' '}
              <TextButton type="button" onClick={() => refetch()}>
                Tentar de novo
              </TextButton>
            </>
          ) : (
            'Carregando…'
          )}
        </ExploreMessage>
      )}
    </ExploreBox>
  )
}
