export type AlbumGenre = {
  id: number
  title: string
  slug: string
}

export type AlbumCountry = {
  title: string
  slug: string
}

export type AlbumLinks = {
  amazon: string
  deezer: string
  lastfm: string
  spotify: string
  youtube: string
  wikipedia: string
}

export type AlbumTrack = {
  name: string
  duration: string
  youtube_url?: string
  youtube_id?: string
  description?: string
  lyrics?: string
}

export type AlbumCreditRole =
  | 'musician'
  | 'producer'
  | 'engineer'
  | 'mixer'
  | 'mastering'
  | 'composer'
  | 'other'

export type AlbumCredit = {
  person_id: number
  name: string
  slug: string
  role: AlbumCreditRole | string
  detail?: string
  /** Featured image URL of the person CPT, if set. */
  image?: string | null
}

export type Album = {
  id?: number
  author?: string
  slug: string
  title: string
  description?: string
  meta_description?: string
  cover: string
  /** Capa de 400px das listagens; null enquanto o WP não a gerou. */
  cover_card?: string | null
  artist?: string
  genres?: AlbumGenre[]
  released?: string
  /** ISO datetime from WP post_modified (list endpoint). */
  modified?: string
  country?: AlbumCountry | null
  label?: string
  links?: AlbumLinks
  /** Normalized Spotify podcast embed URL (episode/show). */
  spotify_embed?: string | null
  tracklist?: AlbumTrack[]
  credits?: AlbumCredit[]
  /** Sugestões da página do álbum, do mais parecido para o menos. */
  similar?: Album[]
}
