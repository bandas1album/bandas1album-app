import type { NextApiRequest, NextApiResponse } from 'next'
import handler from '@/pages/api/revalidate'

function run(revalidate: jest.Mock) {
  const req = {
    method: 'POST',
    headers: {},
    body: { slug: 'quill', paths: ['/', '/album/quill'] }
  } as unknown as NextApiRequest
  const res = {
    revalidate,
    setHeader: jest.fn(),
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis()
  }
  const done = handler(req, res as unknown as NextApiResponse)
  return { res, done }
}

describe('POST /api/revalidate', () => {
  let log: jest.SpyInstance

  beforeEach(() => {
    jest.useFakeTimers()
    log = jest.spyOn(console, 'error').mockImplementation(() => undefined)
  })

  afterEach(() => {
    jest.useRealTimers()
    log.mockRestore()
  })

  it('retries only the path that failed and logs the error', async () => {
    const revalidate = jest
      .fn()
      .mockRejectedValueOnce(new Error('503'))
      .mockResolvedValue(undefined)
    const { res, done } = run(revalidate)
    await jest.runAllTimersAsync()
    await done

    expect(revalidate.mock.calls.map(([p]) => p)).toEqual([
      '/album/quill',
      '/',
      '/pt/album/quill',
      '/pt',
      '/album/quill'
    ])
    expect(log).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(200)
    expect(res.json).toHaveBeenCalledWith({
      ok: true,
      revalidated: ['/', '/pt/album/quill', '/pt', '/album/quill'],
      failed: undefined
    })
  })

  it('gives up after three attempts and reports the failure', async () => {
    const revalidate = jest.fn((path: string) =>
      path === '/' || path === '/pt'
        ? Promise.resolve()
        : Promise.reject(new Error('503'))
    )
    const { res, done } = run(revalidate)
    await jest.runAllTimersAsync()
    await done

    expect(revalidate).toHaveBeenCalledTimes(8)
    expect(res.json).toHaveBeenCalledWith({
      ok: true,
      revalidated: ['/', '/pt'],
      failed: [
        { path: '/album/quill', error: '503' },
        { path: '/pt/album/quill', error: '503' }
      ]
    })
  })
})
