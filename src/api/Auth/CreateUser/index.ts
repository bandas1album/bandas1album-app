import { useMutation } from '@tanstack/react-query'
import { useLocale, type Locale } from '@/i18n'
import { apiBaseUrl } from '@/lib/apiBaseUrl'
import { TCreateUserParams, TCreateUserResponse } from './types'

export const createUser = async (params: TCreateUserParams, locale: Locale) => {
  const body = new FormData()
  body.append('name', params.name)
  body.append('username', params.username)
  body.append('email', params.email)
  body.append('password', params.password)

  const res = await fetch(`${apiBaseUrl}/api/user?lang=${locale}`, {
    method: 'POST',
    credentials: 'omit',
    body
  })

  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as {
      message?: string
    } | null
    throw new Error(data?.message || '')
  }

  return res.json() as Promise<TCreateUserResponse>
}

export const useCreateUser = () => {
  const locale = useLocale()
  return useMutation<TCreateUserResponse, Error, TCreateUserParams>({
    mutationKey: ['auth', 'create-user'],
    mutationFn: (params) => createUser(params, locale)
  })
}
