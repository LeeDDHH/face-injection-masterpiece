/** Which parts of the painting are replaced by the camera. */
export type CompositeMode = 'eyes' | 'mouth' | 'both'
export type SlotName = 'eyes' | 'mouth'

/** Display order; labels come from i18n (modeEyes / modeMouth / modeBoth). */
export const COMPOSITE_MODES: CompositeMode[] = ['eyes', 'mouth', 'both']

export const DEFAULT_MODE: CompositeMode = 'both'

/** Slots drawn for a mode. Slots not listed keep the original painting. */
export function activeSlots(mode: CompositeMode): SlotName[] {
  if (mode === 'both') return ['eyes', 'mouth']
  return [mode]
}
