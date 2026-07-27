import { useRef, useMemo, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { scrollState } from '../store/scroll'
import { roundedRectShape, envelope, smoothstep, lerp } from '../utils/geometry'
import { createExecutionTexture, createPanelTexture } from '../utils/textures'
import { PH } from '../utils/phases'

/* ------------------------------------------------------------------ */
/* Lighting — a simple three-point product-shot rig. No shadow maps    */
/* (cheap), relies on MeshStandardMaterial + a few directional lights. */
/* ------------------------------------------------------------------ */
function Lighting() {
  return (
    <>
      <hemisphereLight args={[0xffffff, 0xd8dce2, 0.9]} />
      <directionalLight position={[4, 6, 5]} intensity={1.15} />
      <directionalLight position={[-5, 2, 3]} intensity={0.35} color={0xbcd8ff} />
      <directionalLight position={[-2, 3, -6]} intensity={0.6} color={0x5eead4} />
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Rig — the shared group all phone parts live in. Handles the overall */
/* spin + hero->center recentering. Every frame it reads the shared    */
/* scroll progress and mutates its own transform directly (no re-render).*/
/* ------------------------------------------------------------------ */
function Rig({ children }) {
  const ref = useRef()
  useFrame((state) => {
    const p = scrollState.progress
    const t = state.clock.elapsedTime
    const recenter = smoothstep(PH.explodeStart, PH.flightStart + 0.02, p)
    ref.current.position.x = lerp(1.6, 0, recenter)
    const spin = smoothstep(PH.explodeStart, PH.reassembleEnd, p)
    ref.current.rotation.y = lerp(0, Math.PI * 2.4, spin) + Math.sin(t * 0.2) * 0.03
    ref.current.rotation.x = Math.sin(t * 0.15) * 0.05
  })
  return <group ref={ref}>{children}</group>
}

/* ------------------------------------------------------------------ */
/* ExplodeLayer — wraps one "part" of the phone. Its local z-offset is */
/* a pure function of scroll progress (envelope: rises, holds, falls), */
/* which is what makes the explode/reassemble fully scrubbable in both */
/* directions with zero extra bookkeeping.                             */
/* ------------------------------------------------------------------ */
function ExplodeLayer({ baseZ, explodeDist, delay = 0, sway = 0, children }) {
  const ref = useRef()
  useFrame((state) => {
    const p = scrollState.progress
    const t = state.clock.elapsedTime
    const amt = envelope(
      p,
      PH.explodeStart + delay, PH.explodeFull + delay,
      PH.reassembleStart - delay, PH.reassembleEnd - delay
    )
    ref.current.position.z = baseZ + amt * explodeDist
    ref.current.position.x = Math.sin(t * 0.4 + delay * 40) * sway * amt
    ref.current.position.y = Math.cos(t * 0.35 + delay * 40) * sway * amt
    ref.current.rotation.z = delay * 6 * amt
  })
  return (
    <group ref={ref} position={[0, 0, baseZ]}>
      {children}
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* Phone chassis + glass — procedurally extruded rounded-rect shapes.   */
/* ------------------------------------------------------------------ */
function Chassis() {
  const geo = useMemo(() => {
    const shape = roundedRectShape(1.35, 2.85, 0.24)
    const g = new THREE.ExtrudeGeometry(shape, {
      depth: 0.14, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 3, curveSegments: 12,
    })
    g.translate(0, 0, -0.07)
    return g
  }, [])
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial color={0x1a1b1f} metalness={0.65} roughness={0.28} />
    </mesh>
  )
}

function Glass() {
  const geo = useMemo(() => new THREE.PlaneGeometry(1.25, 2.75), [])
  return (
    <mesh geometry={geo}>
      <meshPhysicalMaterial
        color={0xdfe7ea}
        transparent
        opacity={0.25}
        roughness={0.05}
        metalness={0.05}
        clearcoat={1}
        side={THREE.DoubleSide}
      />
    </mesh>
  )
}

/** A flat plane textured with a canvas — one "floating screen" layer. */
function TexturePanel({ texture }) {
  return (
    <mesh>
      <planeGeometry args={[1.15, 1.15]} />
      <meshBasicMaterial map={texture} transparent />
    </mesh>
  )
}

/** The execution/BTC chart layer — animates its own canvas texture over time. */
function ExecutionPanel() {
  const { texture, tick } = useMemo(() => createExecutionTexture(), [])
  useEffect(() => {
    const id = setInterval(tick, 220)
    return () => clearInterval(id)
  }, [tick])
  return <TexturePanel texture={texture} />
}

/* ------------------------------------------------------------------ */
/* CameraRig — drives the camera through all four phases purely from   */
/* scrollState.progress. Runs in its own useFrame, independent of Rig,  */
/* since the camera must not inherit the phone's rotation.             */
/* ------------------------------------------------------------------ */
function CameraRig() {
  useFrame((state) => {
    const p = scrollState.progress
    const t = state.clock.elapsedTime
    const cam = state.camera

    if (p < PH.heroEnd) {
      // Scene 1 — static product shot, tiny idle breathing motion.
      const idle = 1 - smoothstep(0, PH.heroEnd, p)
      cam.position.set(0, 0, 7 + Math.sin(t * 0.3) * 0.04 * idle)
      cam.lookAt(1.6, 0, 0)
    } else if (p < PH.flightStart + 0.02) {
      // Scene 2 — recenter as the explode begins.
      const tt = smoothstep(PH.heroEnd, PH.flightStart + 0.02, p)
      cam.position.lerpVectors(new THREE.Vector3(0, 0, 7), new THREE.Vector3(0, 0, 6), tt)
      cam.lookAt(lerp(1.6, 0, tt), 0, 0)
    } else if (p < PH.flightEnd) {
      // Scene 3 — dolly forward through the exploded layer stack.
      const tt = smoothstep(PH.flightStart + 0.02, PH.flightEnd, p)
      cam.position.z = lerp(6, -3.4, tt)
      cam.position.x = Math.sin(tt * Math.PI * 1.6) * 0.4
      cam.position.y = Math.cos(tt * Math.PI * 1.3) * 0.25
      cam.lookAt(0, 0, cam.position.z - 3)
    } else {
      // Scene 4 — pull back to a resting hero shot as it reassembles.
      const tt = smoothstep(PH.reassembleStart, PH.reassembleEnd, p)
      cam.position.lerpVectors(new THREE.Vector3(0, 0, -3.4), new THREE.Vector3(0, 0.35, 6.8), tt)
      cam.lookAt(0, 0, 0)
    }
  })
  return null
}

/* ------------------------------------------------------------------ */
/* Ambient field — decorative floating candlesticks that appear only    */
/* during the explode/flight/reassemble window, for depth and richness. */
/* ------------------------------------------------------------------ */
function Candle({ seed }) {
  const ref = useRef()
  const pos = useMemo(
    () => new THREE.Vector3((Math.random() - 0.5) * 7.5, (Math.random() - 0.5) * 4.5, Math.random() * 4.6 + 0.2),
    []
  )
  const isGreen = useMemo(() => Math.random() > 0.4, [])
  const bodyH = 0.35 + (seed % 10) * 0.05
  useFrame((state) => {
    const p = scrollState.progress
    const t = state.clock.elapsedTime
    const amt = envelope(p, PH.explodeStart, PH.explodeFull + 0.05, PH.reassembleStart, PH.reassembleEnd)
    ref.current.visible = amt > 0.02
    ref.current.scale.setScalar(amt)
    ref.current.position.x = pos.x
    ref.current.position.y = pos.y + Math.sin(t * 0.5 + seed) * 0.2
    ref.current.position.z = pos.z
    ref.current.rotation.y += 0.004
  })
  const color = isGreen ? 0x1fd48a : 0xf2495c
  const emissive = isGreen ? 0x0d5e42 : 0x5c1620
  return (
    <group ref={ref} position={pos}>
      <mesh>
        <boxGeometry args={[0.16, bodyH, 0.07]} />
        <meshStandardMaterial color={color} emissive={emissive} emissiveIntensity={0.6} />
      </mesh>
      <mesh>
        <boxGeometry args={[0.03, bodyH + 0.35, 0.03]} />
        <meshStandardMaterial color={color} emissive={emissive} emissiveIntensity={0.6} />
      </mesh>
    </group>
  )
}

function AmbientField() {
  const items = useMemo(() => Array.from({ length: 18 }, (_, i) => i), [])
  return (
    <>
      {items.map((i) => (
        <Candle key={i} seed={i} />
      ))}
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Experience — top-level scene composition.                           */
/* ------------------------------------------------------------------ */
export default function Experience() {
  const riskTex = useMemo(
    () =>
      createPanelTexture(
        'Risk Engine',
        [
          ['Per-Trade Cap', '2R'],
          ['Daily Limit', '−5R'],
          ['Weekly Drawdown', '−10R'],
          ['Monthly Protection', '−10R'],
        ],
        '#f5a623'
      ),
    []
  )
  const aiTex = useMemo(
    () =>
      createPanelTexture(
        'Orca AI',
        [
          ['Orca Score', '85'],
          ['Regime Fit', '67'],
          ['Edge Index', '79'],
          ['Trader DNA', '72 / 100'],
        ],
        '#818cf8'
      ),
    []
  )
  const psychTex = useMemo(
    () =>
      createPanelTexture(
        'Psychology',
        [
          ['Discipline', '100'],
          ['Consistency', '86'],
          ['Tilt Risk', 'Low'],
          ['Emotional Control', '100'],
        ],
        '#5eead4'
      ),
    []
  )

  return (
    <>
      <color attach="background" args={['#fbfbfa']} />
      <fog attach="fog" args={['#fbfbfa', 5, 17]} />
      <Lighting />
      <CameraRig />
      <Rig>
        <ExplodeLayer baseZ={0} explodeDist={0}>
          <Chassis />
        </ExplodeLayer>
        <ExplodeLayer baseZ={0.08} explodeDist={0.9} delay={0.0} sway={0.03}>
          <Glass />
        </ExplodeLayer>
        <ExplodeLayer baseZ={0.08} explodeDist={4.1} delay={0.01} sway={0.06}>
          <ExecutionPanel />
        </ExplodeLayer>
        <ExplodeLayer baseZ={0.08} explodeDist={3.3} delay={0.02} sway={0.06}>
          <TexturePanel texture={riskTex} />
        </ExplodeLayer>
        <ExplodeLayer baseZ={0.08} explodeDist={2.5} delay={0.03} sway={0.06}>
          <TexturePanel texture={aiTex} />
        </ExplodeLayer>
        <ExplodeLayer baseZ={0.08} explodeDist={1.7} delay={0.04} sway={0.06}>
          <TexturePanel texture={psychTex} />
        </ExplodeLayer>
      </Rig>
      <AmbientField />
    </>
  )
}
