import { fireEvent, render, screen } from '@testing-library/react'

const mockPlayAlbum = jest.fn()
jest.mock('@/contexts/PlayerContext', () => ({
  ...jest.requireActual('@/contexts/PlayerContext'),
  useCoverPlay: () => ({
    activeSlug: null,
    isPlaying: false,
    playAlbum: mockPlayAlbum
  })
}))

import CardAlbum from '.'

describe('<CardAlbum />', () => {
  it('should render the component', () => {
    render(
      <CardAlbum
        artist="4 Cabeça"
        slug="4-cabeca"
        cover="https://cdn.host.com/4-cabeca.png"
        title="4 Cabeça"
      />
    )
  })

  it('should show album image if passed', () => {
    render(
      <CardAlbum
        artist="4 Cabeça"
        slug="4-cabeca"
        cover="https://cdn.host.com/4-cabeca.png"
        title="4 Cabeça"
      />
    )

    expect(screen.getByRole('img').getAttribute('src')).toMatch(/4-cabeca\.png/)
  })

  it('should has album link', () => {
    render(
      <CardAlbum
        artist="4 Cabeça"
        slug="4-cabeca"
        cover="https://cdn.host.com/4-cabeca.png"
        title="4 Cabeça"
      />
    )

    expect(screen.getByRole('link').getAttribute('href')).toEqual(
      '/album/4-cabeca'
    )
  })

  it('should play from the cover without being part of the link', () => {
    const album = {
      artist: 'Kak',
      slug: 'kak',
      cover: 'https://cdn.host.com/kak.png',
      title: 'Kak',
      tracklist: [{ name: 'HCO', duration: '1:45', youtube_id: 'abcdefghijk' }]
    }
    render(<CardAlbum {...album} />)

    // Oculto por padrão: só aparece em telas com mouse.
    const button = screen.getByRole('button', { hidden: true })
    expect(screen.getByRole('link').contains(button)).toBe(false)
    fireEvent.click(button)
    expect(mockPlayAlbum).toHaveBeenCalledWith(album)
  })

  it('should not offer play when the album has no video', () => {
    render(<CardAlbum artist="Kak" slug="kak" cover="" title="Kak" />)

    expect(screen.queryByRole('button', { hidden: true })).toBeNull()
  })
})
