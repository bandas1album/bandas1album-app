import { apiBaseUrl } from './apiBaseUrl'

type RequestOptions = {
  method?: string
  token?: string | null
  body?: unknown
}

/** Chamada à API com a sessão da pessoa. O erro leva `status` e a mensagem. */
export async function apiRequest<T>(
  path: string,
  { method = 'GET', token, body }: RequestOptions
): Promise<T> {
  const res = await fetch(`${apiBaseUrl}/api/${path}`, {
    method,
    credentials: 'omit',
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body ? { 'Content-Type': 'application/json' } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  })
  const data = await res.json().catch(() => null)

  if (!res.ok) {
    // As mensagens da API já vêm no idioma da página.
    throw Object.assign(new Error(data?.code === 'error' ? data.message : ''), {
      status: res.status
    })
  }
  return data as T
}
