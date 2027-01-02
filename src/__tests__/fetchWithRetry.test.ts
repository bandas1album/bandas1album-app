import { fetchWithRetry } from '@/lib/fetchWithRetry'

const originalFetch = global.fetch
const reply = (status: number) => ({ status } as Response)

describe('fetchWithRetry', () => {
  afterEach(() => {
    global.fetch = originalFetch
  })

  it('tenta de novo quando a API está ocupada ou a conexão cai', async () => {
    const mock = jest
      .fn()
      .mockResolvedValueOnce(reply(503))
      .mockRejectedValueOnce(new Error('network'))
      .mockResolvedValueOnce(reply(200))
    global.fetch = mock

    expect((await fetchWithRetry('x', 3, 1)).status).toBe(200)
    expect(mock).toHaveBeenCalledTimes(3)
  })

  it('não repete em 404 e desiste após o limite', async () => {
    const notFound = jest.fn().mockResolvedValue(reply(404))
    global.fetch = notFound
    expect((await fetchWithRetry('x', 3, 1)).status).toBe(404)
    expect(notFound).toHaveBeenCalledTimes(1)

    const busy = jest.fn().mockResolvedValue(reply(503))
    global.fetch = busy
    expect((await fetchWithRetry('x', 2, 1)).status).toBe(503)
    expect(busy).toHaveBeenCalledTimes(3)
  })
})
