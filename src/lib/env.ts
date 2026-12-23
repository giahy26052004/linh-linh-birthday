export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
export const isMobile = matchMedia('(max-width: 760px), (pointer: coarse)').matches
export const hasWebGL = (() => {
  try {
    return !!document.createElement('canvas').getContext('webgl2')
  } catch {
    return false
  }
})()
