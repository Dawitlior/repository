# Orca Investment — Spatial Scrollytelling (R3F)

A real React Three Fiber + GSAP ScrollTrigger build of the "exploding product"
scrollytelling sequence: a 3D phone sits still, then as you scroll it rotates,
its glass pops off, and four internal "feature layers" (Execution, Risk,
Intelligence, Psychology) separate into an exploded view. The camera then
dollies forward through the floating stack while contextual captions fade in
next to the layer currently in view, before everything reassembles at the
bottom of the sequence. Below that sits a normal marketing page (stats,
features, risk engine, final CTA).

## Run it

This is a real Vite + React project, not a static file — it needs Node and a
package install before it will run.

```bash
npm install
npm run dev
```

Then open the local URL Vite prints (usually `http://localhost:5173`).

To produce a static production build:

```bash
npm run build
npm run preview
```

## How the performance-critical scroll wiring works

- **One shared scroll value, not React state.** `src/store/scroll.js` exports
  a plain mutable object (`scrollState.progress`). A single GSAP `ScrollTrigger`
  in `src/App.jsx` (`scrub: 0.35`, no pinning) updates that object on scroll.
  Every Three.js object animates by reading `scrollState.progress` inside its
  own `useFrame` callback and mutating its `ref.current` transform directly —
  nothing calls `setState` on every scroll tick, so the React tree never
  re-renders during scroll. That's what keeps this smooth at 60fps on
  everything from an M-series MacBook down to a mid-range laptop.
- **Fixed canvas, normal-flow content.** `.canvas-fixed` is `position: fixed`
  and never moves. The actual scrollable page (`.scrolly` inside `.content`)
  is normal document flow — it truly scrolls past the canvas, exactly as
  requested, rather than being scroll-jacked/pinned.
- **Explode/reassemble is a pure function of scroll progress.** Every layer's
  z-offset is `envelope(progress, ...)` — a function that rises 0→1, holds,
  then falls back to 0 (see `src/utils/geometry.js`). Because it's a pure
  function of the scrollbar position, scrolling back up reverses the
  explosion automatically; there's no one-way "trigger" to reset.

## Structure

```
src/
  App.jsx                 – layout, master ScrollTrigger, caption DOM
  components/
    Experience.jsx        – the R3F scene: rig, exploded layers, camera, ambient field
    MarketingSections.jsx – stats / features / risk engine / CTA / footer
    Nav.jsx                – fixed header
  store/scroll.js         – shared mutable scroll progress
  utils/
    geometry.js            – rounded-rect shape, smoothstep, envelope helpers
    phases.js               – scroll phase boundaries (single source of truth)
    textures.js              – canvas-texture generators for the floating screens
  styles.css
```

## Notes on the 3D models

The phone chassis/glass are procedurally built (`ExtrudeGeometry` off a
rounded-rect `Shape`) rather than an imported photorealistic glTF — there's no
asset pipeline here, just Three.js primitives with real PBR materials and a
three-point light rig. Swap in a glTF via `useGLTF` from `@react-three/drei`
if you want a literal device model later; the explode/camera logic doesn't
care what mesh is inside each `ExplodeLayer`.
