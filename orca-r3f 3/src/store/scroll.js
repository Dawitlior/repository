// A deliberately plain mutable object — NOT React state.
//
// The master GSAP ScrollTrigger in App.jsx writes `scrollState.progress`
// on every scroll tick. Every Three.js object that needs to react to scroll
// reads this value inside its own `useFrame` callback and mutates its own
// ref directly. If this were React state instead, every scroll tick would
// re-render the whole component tree at up to 60fps — this sidesteps that
// entirely and keeps the animation loop on the render thread.
export const scrollState = {
  progress: 0,
}
