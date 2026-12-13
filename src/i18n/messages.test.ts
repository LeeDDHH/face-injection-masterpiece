import { describe, expect, it } from 'vitest'
import { artworks } from '../artworks'
import { detectLocale, MESSAGES } from './messages'

describe('detectLocale', () => {
  it('prefers the saved choice', () => {
    expect(detectLocale('ja', ['ko-KR'])).toBe('ja')
  })

  it('ignores an unknown saved value', () => {
    expect(detectLocale('fr', ['ja-JP'])).toBe('ja')
  })

  it('uses the first supported browser language', () => {
    expect(detectLocale(null, ['en-US', 'ja', 'ko'])).toBe('ja')
    expect(detectLocale(null, ['KO-kr'])).toBe('ko')
  })

  it('falls back to Korean', () => {
    expect(detectLocale(null, ['en-US', 'fr'])).toBe('ko')
    expect(detectLocale(null, [])).toBe('ko')
  })
})

describe('translations', () => {
  it('have no empty strings', () => {
    for (const messages of Object.values(MESSAGES)) {
      for (const [key, value] of Object.entries(messages)) {
        if (typeof value === 'string') expect(value, key).not.toBe('')
      }
    }
  })

  it('cover every artwork title and museum', () => {
    for (const art of artworks) {
      for (const locale of ['ko', 'ja'] as const) {
        expect(art.title[locale], `${art.id} title ${locale}`).toBeTruthy()
        expect(art.museum[locale], `${art.id} museum ${locale}`).toBeTruthy()
      }
    }
  })
})
