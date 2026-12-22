// Effect levels shared by the scene, updated once per frame by <Director/>
export const fx = { boost: 0, flash: 0, finale: false }
export const PALETTES = {
  Gold: ['#F5D78E', '#73E8FF', '#8C75FF'],
  Aurora: ['#73E8FF', '#8C75FF', '#246BFD'],
  Snow: ['#F5FAFF', '#F5FAFF', '#73E8FF'],
}
export type Palette = keyof typeof PALETTES
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
