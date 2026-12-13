/** Which parts of the painting are replaced by the camera. */
export type CompositeMode = 'eyes' | 'mouth' | 'both'
export type SlotName = 'eyes' | 'mouth'

export const COMPOSITE_MODES: { value: CompositeMode; label: string }[] = [
  { value: 'eyes', label: '눈' },
  { value: 'mouth', label: '입' },
  { value: 'both', label: '눈+입' },
]

export const DEFAULT_MODE: CompositeMode = 'both'

/** Slots drawn for a mode. Slots not listed keep the original painting. */
export function activeSlots(mode: CompositeMode): SlotName[] {
  if (mode === 'both') return ['eyes', 'mouth']
  return [mode]
}
