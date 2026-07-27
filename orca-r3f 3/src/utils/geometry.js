import * as THREE from 'three'

/** A rounded-rectangle THREE.Shape, used to extrude the phone chassis/glass. */
export function roundedRectShape(w, h, r) {
  const s = new THREE.Shape()
  const x = -w / 2
  const y = -h / 2
  s.moveTo(x, y + r)
  s.lineTo(x, y + h - r)
  s.quadraticCurveTo(x, y + h, x + r, y + h)
  s.lineTo(x + w - r, y + h)
  s.quadraticCurveTo(x + w, y + h, x + w, y + h - r)
  s.lineTo(x + w, y + r)
  s.quadraticCurveTo(x + w, y, x + w - r, y)
  s.lineTo(x + r, y)
  s.quadraticCurveTo(x, y, x, y + r)
  return s
}

export function smoothstep(edge0, edge1, x) {
  const t = THREE.MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1)
  return t * t * (3 - 2 * t)
}

export function lerp(a, b, t) {
  return a + (b - a) * t
}

/**
 * Rises 0 -> 1 between riseStart/riseEnd, holds at 1, then falls 1 -> 0
 * between fallStart/fallEnd. This "hump" shape is what drives every
 * explode/reassemble animation in the scene — because it's a pure function
 * of the scroll progress, scrolling back up reverses it automatically.
 */
export function envelope(p, riseStart, riseEnd, fallStart, fallEnd) {
  const up = smoothstep(riseStart, riseEnd, p)
  const down = 1 - smoothstep(fallStart, fallEnd, p)
  return Math.min(up, down)
}
