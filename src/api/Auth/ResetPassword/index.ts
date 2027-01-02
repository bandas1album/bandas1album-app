import { useMutation } from '@tanstack/react-query'
import { useLocale, type Locale } from '@/i18n'
import { apiBaseUrl } from '@/lib/apiBaseUrl'
import { TResetPasswordParams, TResetPasswordResponse } from './types'

export const resetPassword = async (
  params: TResetPasswordParams,
  locale: Locale
) => {
  const body = new FormData()
  body.append('login', params.login)
  body.append('password', params.password)
  body.append('key', params.key)

  const res = await fetch(
    `${apiBaseUrl}/api/auth/reset-password?lang=${locale}`,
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

  return res.json() as Promise<TResetPasswordResponse>
}

export const useResetPassword = () => {
  const locale = useLocale()
  return useMutation<TResetPasswordResponse, Error, TResetPasswordParams>({
    mutationKey: ['auth', 'reset-password'],
    mutationFn: (params) => resetPassword(params, locale)
  })
}
