import { useMutation } from '@tanstack/react-query'
import { useLocale, type Locale } from '@/i18n'
import { apiBaseUrl } from '@/lib/apiBaseUrl'
import { TLostPasswordParams, TLostPasswordResponse } from './types'

export const lostPassword = async (
  params: TLostPasswordParams,
  locale: Locale
) => {
  const body = new FormData()
  body.append('login', params.login)

  const res = await fetch(
    `${apiBaseUrl}/api/auth/lost-password?lang=${locale}`,
    {
      method: 'POST',
      credentials: 'omit',
      body
    }
  )

  if (!res.ok) {
    const data = (await res.json().catch(() => null)) as {
      message?: string
    } | null
    throw new Error(data?.message || '')
  }

  return res.json() as Promise<TLostPasswordResponse>
}

export const useLostPassword = () => {
  const locale = useLocale()
  return useMutation<TLostPasswordResponse, Error, TLostPasswordParams>({
    mutationKey: ['auth', 'lost-password'],
    mutationFn: (params) => lostPassword(params, locale)
  })
}
