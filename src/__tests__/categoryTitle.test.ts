import { getMessages } from '@/i18n'

const title = (type: string, name: string) =>
  getMessages('pt').seo.categoryTitle(type, name)

describe('título das páginas de categoria em português', () => {
  it.each([
    ['country', 'Alemanha', 'Bandas da Alemanha com apenas um álbum'],
    ['country', 'Brasil', 'Bandas do Brasil com apenas um álbum'],
    ['country', 'Cuba', 'Bandas de Cuba com apenas um álbum'],
    ['country', 'Porto Rico', 'Bandas de Porto Rico com apenas um álbum'],
    [
      'country',
      'Estados Unidos',
      'Bandas dos Estados Unidos com apenas um álbum'
    ],
    ['genre', 'Hard Rock', 'Bandas de Hard Rock com apenas um álbum'],
    ['year', '1971', 'Bandas de 1971 com apenas um álbum']
  ])('%s %s', (type, name, expected) => {
    expect(title(type, name)).toBe(`${expected} | Bandas 1 Álbum`)
  })
})
