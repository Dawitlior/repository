// Single source of truth for scroll-phase boundaries, shared by the 3D
// scene (Experience.jsx) and the DOM caption timing (App.jsx), expressed as
// fractions of the total scrolly-zone height. The scrolly zone is six
// stacked 100vh panels: hero, four captions, reassemble.
export const PH = {
  heroEnd: 1 / 6,
  explodeStart: 1 / 6,
  explodeFull: 1 / 6 + 0.08,
  flightStart: 1 / 6,
  flightEnd: 5 / 6,
  reassembleStart: 5 / 6,
  reassembleEnd: 1,
  captions: [
    [1 / 6, 2 / 6],
    [2 / 6, 3 / 6],
    [3 / 6, 4 / 6],
    [4 / 6, 5 / 6],
  ],
}
