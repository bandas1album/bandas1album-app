import { changelog } from '@/data/changelog'
import { version } from '../../package.json'

const weight = (value: string) =>
  value.split('.').reduce((total, part) => total * 1000 + Number(part), 0)

describe('changelog', () => {
  it('começa na versão do package.json', () => {
    expect(changelog[0]?.version).toBe(version)
  })

  it('vai da mais nova para a mais antiga', () => {
    changelog.slice(1).forEach((release, index) => {
      const newer = changelog[index]
      expect(weight(release.version)).toBeLessThan(weight(newer.version))
      expect(release.date <= newer.date).toBe(true)
    })
  })
})
