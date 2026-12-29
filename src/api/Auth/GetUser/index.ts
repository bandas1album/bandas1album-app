import { useQuery } from '@tanstack/react-query'
import { apiBaseUrl } from '@/lib/apiBaseUrl'
import { TGetUserResponse } from './types'

type HttpError = Error & { status?: number }

/** Só 401/403 indicam sessão inválida; falha de rede ou 5xx não. */
export const isAuthError = (error: unknown): boolean => {
  const status = (error as HttpError | null)?.status
  return status === 401 || status === 403
}

export const getUser = async (token: string) => {
  const res = await fetch(`${apiBaseUrl}/api/user`, {
    credentials: 'omit',
    headers: {
      Authorization: `Bearer ${token}`
    }
  })

  if (!res.ok) {
    const error: HttpError = new Error('Falha ao carregar o usuário')
    error.status = res.status
    throw error
  }

  return res.json() as Promise<TGetUserResponse>
}

export const useGetUser = (token: string | null) => {
  return useQuery({
    queryKey: ['user', token],
    queryFn: () => getUser(token as string),
    enabled: !!token,
    retry: (failureCount, error) => !isAuthError(error) && failureCount < 3,
    staleTime: 1000 * 60 * 5
  })
}
