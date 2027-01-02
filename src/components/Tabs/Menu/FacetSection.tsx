import Link from 'next/link'
import { useMemo, useState } from 'react'
import { ChevronDown, ChevronDownCircle } from '@styled-icons/ionicons-outline'
import {
  useGetMenuFacet,
  type MenuFacet,
  type MenuFacetType
} from '@/api/Menu/GetMenuFacet'
import { useMessages } from '@/i18n'
import { groupByDecade, sortByTitle } from '@/utils/menuFacets'
import {
  DecadeTitle,
  DecadeYears,
  FacetLink,
  MenuMessage,
  MenuRetry,
  MenuTitle,
  Submenu
} from './styles'

type FacetSectionProps = {
  type: MenuFacetType
  title: string
}

const PATHS = { genre: 'genre', country: 'country', released: 'year' } as const

const Facet = ({ type, item }: { type: MenuFacetType; item: MenuFacet }) => (
  <FacetLink as={Link} prefetch={false} href={`/${PATHS[type]}/${item.slug}`}>
    <strong>{item.title}</strong>
    <span>{item.count}</span>
  </FacetLink>
)

/** Lista colapsada de gêneros, países ou décadas (cada uma com seus anos). */
export default function FacetSection({ type, title }: FacetSectionProps) {
  const t = useMessages()
  // A lista só é buscada quando a pessoa abre a seção.
  const [opened, setOpened] = useState(false)
  const { data, isError, isFetching, refetch } = useGetMenuFacet(type, opened)

  const items = useMemo(
    () => (type === 'released' ? [] : sortByTitle(data ?? [], t.lang)),
    [data, type, t.lang]
  )
  const decades = useMemo(
    () =>
      type === 'released' ? groupByDecade(data ?? [], t.common.decade) : [],
    [data, type, t.common.decade]
  )

  return (
    <details
      name="menu"
      onToggle={(event) => {
        if (event.currentTarget.open) setOpened(true)
      }}
    >
      <MenuTitle>
        <span>{title}</span>
        <ChevronDownCircle />
      </MenuTitle>

      <Submenu $loading={isFetching}>
        {items.map((item) => (
          <li key={item.slug}>
            <Facet type={type} item={item} />
          </li>
        ))}
        {decades.map((decade) => (
          <li key={decade.start}>
            <details
              name="menu-decade"
              // O evento subiria para a seção de fora.
              onToggle={(event) => event.stopPropagation()}
            >
              <DecadeTitle>
                <strong>{decade.label}</strong>
                <span>{decade.count}</span>
                <ChevronDown />
              </DecadeTitle>
              <DecadeYears>
                {decade.years.map((year) => (
                  <li key={year.slug}>
                    <Facet type={type} item={year} />
                  </li>
                ))}
              </DecadeYears>
            </details>
          </li>
        ))}
        {data ? null : (
          <MenuMessage as="li" aria-live="polite">
            {isError ? (
              <>
                {t.menu.loadFailed}{' '}
                <MenuRetry type="button" onClick={() => void refetch()}>
                  {t.common.retry}
                </MenuRetry>
              </>
            ) : (
              t.common.loading
            )}
          </MenuMessage>
        )}
      </Submenu>
    </details>
  )
}
