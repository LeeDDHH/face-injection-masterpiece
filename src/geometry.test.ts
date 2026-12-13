import { describe, expect, it } from 'vitest'
import { connectionIndices, fitToAspect, landmarkBounds, smoothRect } from './geometry'

describe('landmarkBounds', () => {
  it('returns pixel bounds of selected landmarks only', () => {
    const lm = [
      { x: 0.1, y: 0.2 },
      { x: 0.5, y: 0.5 },
      { x: 0.3, y: 0.6 },
      { x: 0.9, y: 0.9 },
    ]
    expect(landmarkBounds(lm, [0, 1, 2], 100, 200)).toEqual({ x: 10, y: 40, width: 40, height: 80 })
  })

  it('returns null when no index exists', () => {
    expect(landmarkBounds([], [5], 100, 100)).toBeNull()
  })
})

describe('fitToAspect', () => {
  it('widens a tall box to the target aspect around the same center', () => {
    const r = fitToAspect({ x: 40, y: 40, width: 20, height: 20 }, 2, 0)
    expect(r).toEqual({ x: 30, y: 40, width: 40, height: 20 })
  })

  it('heightens a wide box (e.g. closed eyes) instead of shrinking width', () => {
    const r = fitToAspect({ x: 0, y: 48, width: 100, height: 4 }, 4, 0)
    expect(r.width).toBe(100)
    expect(r.height).toBe(25)
    expect(r.y + r.height / 2).toBe(50)
  })

  it('applies padding before fitting', () => {
    const r = fitToAspect({ x: 0, y: 0, width: 10, height: 10 }, 1, 0.5)
    expect(r).toEqual({ x: -2.5, y: -2.5, width: 15, height: 15 })
  })
})

describe('smoothRect', () => {
  it('returns next when there is no previous', () => {
    const next = { x: 1, y: 2, width: 3, height: 4 }
    expect(smoothRect(null, next, 0.5)).toBe(next)
  })

  it('moves part way toward next', () => {
    const r = smoothRect({ x: 0, y: 0, width: 10, height: 10 }, { x: 10, y: 10, width: 20, height: 20 }, 0.5)
    expect(r).toEqual({ x: 5, y: 5, width: 15, height: 15 })
  })
})

describe('connectionIndices', () => {
  it('dedupes start/end indices', () => {
    expect(connectionIndices([{ start: 1, end: 2 }, { start: 2, end: 3 }]).sort()).toEqual([1, 2, 3])
  })
})
