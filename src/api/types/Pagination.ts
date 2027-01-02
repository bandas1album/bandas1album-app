export type PaginationParams = {
  pageParam: number
  per_page: number
  order: string
  order_by: string
  /** Sorteio da ordem (home); o mesmo valor mantém a mesma ordem. */
  seed?: number
  taxonomy?: {
    category: string
    slug: string
  }
}
