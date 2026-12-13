import { describe, expect, it } from 'vitest'
import { activeSlots } from './compositeMode'

describe('activeSlots', () => {
  it('eyes only', () => expect(activeSlots('eyes')).toEqual(['eyes']))
  it('mouth only', () => expect(activeSlots('mouth')).toEqual(['mouth']))
  it('both', () => expect(activeSlots('both')).toEqual(['eyes', 'mouth']))
})
