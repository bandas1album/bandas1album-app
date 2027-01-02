import { useEffect, useMemo, useRef, useState } from 'react'
import debounce from 'lodash/debounce'
import { HelpCircle } from '@styled-icons/ionicons-outline'
import {
  SearchAutocomplete,
  SearchControl,
  SearchError,
  SearchForm,
  SearchHelp,
  SearchInput
} from './styles'
import Link from 'next/link'
import { useGetAlbumsSearch } from '@/api/Albums/GetAlbumsSearch'
import type { GetAlbumsSearchResponse } from '@/api/Albums/GetAlbumsSearch/types'
import { gaEvent } from '@/lib/gtag'

type SearchAlbum = NonNullable<
  NonNullable<NonNullable<GetAlbumsSearchResponse['data']>['albums']>[number]
>
type SearchGenre = NonNullable<
  NonNullable<NonNullable<GetAlbumsSearchResponse['data']>['genres']>[number]
>
type SearchCountry = NonNullable<
  NonNullable<NonNullable<GetAlbumsSearchResponse['data']>['countries']>[number]
>

// Envolve em <u> os trechos do texto que casam com o termo buscado
// (case-insensitive), destacando o que foi digitado no input.
function highlightMatch(text: string, term: string) {
  const words = term.split(/\s+/).filter(Boolean)
  if (!words.length) return text

  const escaped = words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const parts = text.split(new RegExp(`(${escaped.join('|')})`, 'gi'))

  // Com um grupo de captura, os trechos encontrados caem nos índices ímpares.
  return parts.map((part, index) =>
    index % 2 ? <u key={index}>{part}</u> : part
  )
}

export default function TabsSearch({ focus }: { focus: boolean }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [search, setSearch] = useState('')
  const applySearch = useMemo(
    () => debounce((value: string) => setSearch(value.trim()), 500),
    []
  )
  const { data, isError, isPlaceholderData } = useGetAlbumsSearch(search)

  const hasTerm = search.length >= 2
  const autocomplete = hasTerm ? data : undefined
  const results = autocomplete?.data
  const hasResults = Boolean(
    results?.albums?.length ||
      results?.genres?.length ||
      results?.countries?.length
  )
  const isSettled = hasTerm && data !== undefined && !isPlaceholderData
  const notFound = isSettled && !isError && !hasResults

  useEffect(() => () => applySearch.cancel(), [applySearch])

  useEffect(() => {
    if (!isSettled) return
    gaEvent(hasResults ? 'search' : 'search_no_results', {
      search_term: search.slice(0, 100)
    })
  }, [isSettled, hasResults, search])

  useEffect(() => {
    // Ao abrir a busca, foca o input (abre o teclado no mobile).
    // Ao fechar pelo toggle, remove o foco para dispensar o teclado —
    // o que faz o visualViewport voltar ao normal e zerar o offset.
    if (focus) {
      inputRef.current?.focus()
    } else {
      inputRef.current?.blur()
    }
  }, [focus])

  return (
    <SearchForm
      className="m-tabs-search"
      onSubmit={(event) => {
        // Enter busca na hora, sem recarregar a página.
        event.preventDefault()
        applySearch.flush()
      }}
    >
      <SearchControl className="m-tabs-search__control">
        <SearchInput
          ref={inputRef}
          onChange={(e) => applySearch(e.target.value)}
          aria-label="Buscar por álbum, banda, gênero ou país"
          type="text"
          placeholder="Faça sua busca"
        />

        <SearchHelp
          type="button"
          className="m-tabs-search__help"
          title="Você pode pesquisar por álbum, banda/artista, gênero ou país."
        >
          <HelpCircle aria-hidden="true" />
        </SearchHelp>
      </SearchControl>

      {hasTerm && isError ? (
        <SearchError role="alert">
          A busca não respondeu. Tente de novo em instantes.
        </SearchError>
      ) : notFound ? (
        <SearchError role="status">
          Não foi possível encontrar o álbum, banda/artista, gênero ou país
          buscado.
        </SearchError>
      ) : null}

      <SearchAutocomplete className="m-tabs-search__autocomplete">
        {autocomplete?.data?.albums?.length &&
          autocomplete.data.albums?.map((album: SearchAlbum) => (
            <li key={album.slug}>
              <Link href={`/album/${album.slug}`}>
                Álbuns /{' '}
                <strong>
                  {highlightMatch(
                    album.title === album.artist
                      ? album.title || ''
                      : `${album.artist} - ${album.title}`,
                    search
                  )}
                </strong>
              </Link>
            </li>
          ))}

        {autocomplete?.data?.genres?.length &&
          autocomplete.data.genres?.map((genre: SearchGenre) => (
            <li key={genre.slug}>
              <Link href={`/genre/${genre.slug}`}>
                Gêneros /{' '}
                <strong>{highlightMatch(genre.title || '', search)}</strong>
              </Link>
            </li>
          ))}

        {autocomplete?.data?.countries?.length &&
          autocomplete.data.countries?.map((country: SearchCountry) => (
            <li key={country.slug}>
              <Link href={`/country/${country.slug}`}>
                País /{' '}
                <strong>{highlightMatch(country.title || '', search)}</strong>
              </Link>
            </li>
          ))}
      </SearchAutocomplete>
    </SearchForm>
  )
}
