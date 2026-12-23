import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { isMobile, reducedMotion } from '../lib/env'
import Stage from './Stage'

const rand = (a: number, b: number) => a + Math.random() * (b - a)
const ease = (t: number) => 1 - (1 - Math.min(Math.max(t, 0), 1)) ** 3

/** Dải lụa: mặt phẳng uốn theo đường sóng, xoắn nhẹ, trôi vào từ bên ngoài. */
function Ribbon({ y, z, color, phase, from, tilt }: { y: number; z: number; color: string; phase: number; from: number; tilt: number }) {
  const mesh = useRef<THREE.Mesh>(null)
  const geo = useMemo(() => new THREE.PlaneGeometry(1, 1, isMobile ? 70 : 140, 6), [])
  const base = useMemo(() => Float32Array.from(geo.attributes.position.array), [geo])
  const shape = (t: number) => {
    const pos = geo.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < pos.count; i++) {
      const u = base[i * 3] // -0.5..0.5 dọc dải
      const v = base[i * 3 + 1]
      const twist = Math.sin(u * 7 + t * 0.35 + phase) * 1.3
      const width = 0.75 * (1 - Math.abs(u) * 0.7)
      pos.setXYZ(
        i,
        u * 22,
        Math.sin(u * 5.5 + t * 0.4 + phase) * 0.9 + Math.cos(twist) * v * width + u * tilt,
        Math.sin(twist) * v * width + Math.cos(u * 4 + t * 0.3) * 0.6,
      )
    }
    pos.needsUpdate = true
    geo.computeVertexNormals()
  }
  useLayoutEffect(() => shape(0))
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (!reducedMotion) shape(t)
    mesh.current!.position.x = reducedMotion ? 0 : from * (1 - ease((t - 0.5) / 2.4))
  })
  return (
    <mesh ref={mesh} geometry={geo} position={[0, y, z]} frustumCulled={false}>
      <meshPhysicalMaterial color={color} roughness={0.28} metalness={0.25} sheen={1} sheenColor="#fff1e4" clearcoat={0.6} side={THREE.DoubleSide} />
    </mesh>
  )
}

function Balloon({ x, y, z, color, scale, phase }: { x: number; y: number; z: number; color: string; scale: number; phase: number }) {
  const g = useRef<THREE.Group>(null)
  const { width } = useThree((s) => s.viewport)
  // x tính theo nửa bề ngang khung nhìn để màn hẹp vẫn thấy bóng ở hai mép
  const px = x * (width / 2)
  const string = useMemo(() => {
    const pts = Array.from({ length: 24 }, (_, i) => new THREE.Vector3(Math.sin(i / 3) * 0.08, -1.05 - i * 0.09, 0))
    return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#c9a35f', transparent: true, opacity: 0.7 }))
  }, [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime + phase
    const rise = reducedMotion ? 1 : ease((clock.elapsedTime - 0.3) / 2.6)
    g.current!.position.set(px + Math.sin(t * 0.35) * 0.18, y + Math.sin(t * 0.55) * 0.28 - (1 - rise) * 6, z)
    g.current!.rotation.z = Math.sin(t * 0.4) * 0.09
  })
  return (
    <group ref={g} scale={scale}>
      <mesh scale={[1, 1.22, 1]}>
        <sphereGeometry args={[0.8, 40, 40]} />
        <meshPhysicalMaterial color={color} roughness={0.12} metalness={0.35} clearcoat={1} />
      </mesh>
      <mesh position={[0, -1.02, 0]}>
        <coneGeometry args={[0.11, 0.16, 12]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <primitive object={string} />
    </group>
  )
}

function PearlString({ side, drop, z }: { side: number; drop: number; z: number }) {
  const g = useRef<THREE.Group>(null)
  const { width, height } = useThree((s) => s.viewport)
  useFrame(({ clock }) => {
    g.current!.rotation.z = Math.sin(clock.elapsedTime * 0.5 + drop) * 0.035
  })
  return (
    <group ref={g} position={[side * (width / 2), height / 2 + 0.3, z]}>
      {Array.from({ length: drop }, (_, i) => (
        <mesh key={i} position={[0, -i * 0.21, 0]} scale={i === drop - 1 ? 1.9 : 1}>
          <sphereGeometry args={[0.085, 16, 16]} />
          <meshPhysicalMaterial color="#fff4ee" roughness={0.15} metalness={0.2} iridescence={1} clearcoat={1} />
        </mesh>
      ))}
    </group>
  )
}

type Drift = { x: number; y: number; z: number; s: number; speed: number; spin: number; phase: number }

/** Một InstancedMesh cho cánh hoa hoặc ngọc trai: rơi/bay chậm rồi quay vòng lại. */
function Drifting({ count, rise, spread, size, children }: { count: number; rise: number; spread: number; size: [number, number]; children: React.ReactNode }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const items = useMemo<Drift[]>(
    () => Array.from({ length: count }, () => ({ x: rand(-spread, spread), y: rand(-6, 6), z: rand(-5, 3), s: rand(...size), speed: rand(0.15, 0.45), spin: rand(0.2, 0.9), phase: rand(0, 7) })),
    [count, spread, size],
  )
  const o = useMemo(() => new THREE.Object3D(), [])
  const place = (t: number) => {
    items.forEach((p, i) => {
      const y = ((((p.y + rise * p.speed * t + 6) % 12) + 12) % 12) - 6
      o.position.set(p.x + Math.sin(t * 0.3 + p.phase) * 0.5, y, p.z)
      o.rotation.set(t * p.spin + p.phase, t * p.spin * 0.7, p.phase)
      o.scale.setScalar(p.s)
      o.updateMatrix()
      ref.current!.setMatrixAt(i, o.matrix)
    })
    ref.current!.instanceMatrix.needsUpdate = true
  }
  useLayoutEffect(() => place(0))
  useFrame(({ clock }) => !reducedMotion && place(clock.elapsedTime))
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      {children}
    </instancedMesh>
  )
}

function petalGeometry() {
  const s = new THREE.Shape()
  s.moveTo(0, -0.5)
  s.bezierCurveTo(0.55, -0.2, 0.55, 0.45, 0.14, 0.5)
  s.quadraticCurveTo(0, 0.36, -0.14, 0.5)
  s.bezierCurveTo(-0.55, 0.45, -0.55, -0.2, 0, -0.5)
  const g = new THREE.ShapeGeometry(s, 8)
  const p = g.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < p.count; i++) p.setZ(i, (p.getX(i) ** 2 + p.getY(i) ** 2) * 0.55)
  g.computeVertexNormals()
  return g
}

function Sparkles({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null)
  const positions = useMemo(() => Float32Array.from({ length: count * 3 }, (_, i) => (i % 3 === 0 ? rand(-10, 10) : i % 3 === 1 ? rand(-6, 6) : rand(-6, 3))), [count])
  const map = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = c.height = 64
    const g = c.getContext('2d')!
    const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32)
    grd.addColorStop(0, 'rgba(255,255,255,1)')
    grd.addColorStop(0.25, 'rgba(255,214,140,.9)')
    grd.addColorStop(1, 'rgba(255,200,120,0)')
    g.fillStyle = grd
    g.fillRect(0, 0, 64, 64)
    return new THREE.CanvasTexture(c)
  }, [])
  useFrame(({ clock }) => {
    if (reducedMotion) return
    const t = clock.elapsedTime
    ref.current!.position.y = Math.sin(t * 0.15) * 0.4
    ;(ref.current!.material as THREE.PointsMaterial).opacity = Math.min(t / 1.5, 1) * (0.75 + Math.sin(t * 1.7) * 0.2)
  })
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial map={map} size={0.16} transparent depthWrite={false} color="#e7b866" />
    </points>
  )
}

/** Camera lệch theo chuột (chỉ desktop). */
function Parallax() {
  const target = useRef({ x: 0, y: 0 })
  useEffect(() => {
    if (isMobile || reducedMotion) return
    const move = (e: PointerEvent) => {
      target.current = { x: e.clientX / innerWidth - 0.5, y: e.clientY / innerHeight - 0.5 }
    }
    addEventListener('pointermove', move)
    return () => removeEventListener('pointermove', move)
  }, [])
  useFrame(({ camera }, dt) => {
    camera.position.x = THREE.MathUtils.damp(camera.position.x, target.current.x * 1.4, 2.5, dt)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, -target.current.y * 0.9, 2.5, dt)
    camera.lookAt(0, 0, 0)
  })
  return null
}

export default function HeroScene() {
  const petal = useMemo(petalGeometry, [])
  return (
    <Stage className="stage" camera={[0, 0, 10]}>
      <Parallax />
      <Ribbon y={2.9} z={-3} color="#eeb4bd" phase={0} from={-18} tilt={1.6} />
      <Ribbon y={-3.1} z={-2} color="#e7cc93" phase={2.4} from={18} tilt={-1.2} />
      {!isMobile && <Ribbon y={-1.2} z={-6} color="#f7d5da" phase={4.1} from={-20} tilt={-2.4} />}
      <Balloon x={-0.86} y={0.7} z={-1} color="#e99bad" scale={isMobile ? 0.55 : 0.95} phase={0} />
      <Balloon x={-0.68} y={-1.3} z={-3} color="#f3d9c3" scale={isMobile ? 0.5 : 0.85} phase={2} />
      <Balloon x={0.85} y={1.2} z={-2} color="#d8b36c" scale={isMobile ? 0.5 : 0.9} phase={4} />
      <Balloon x={0.8} y={-1.1} z={0} color="#f4bcc8" scale={isMobile ? 0.45 : 0.75} phase={5.5} />
      <PearlString side={-0.93} drop={13} z={0} />
      <PearlString side={-0.8} drop={8} z={-1} />
      <PearlString side={0.92} drop={11} z={0} />
      {!isMobile && <PearlString side={0.78} drop={6} z={-1} />}
      <Drifting count={isMobile ? 26 : 60} rise={-1} spread={9} size={[0.16, 0.34]}>
        <primitive object={petal} attach="geometry" />
        <meshStandardMaterial color="#e48ea0" roughness={0.55} side={THREE.DoubleSide} />
      </Drifting>
      <Drifting count={isMobile ? 14 : 34} rise={0.6} spread={9} size={[0.04, 0.13]}>
        <sphereGeometry args={[1, 16, 16]} />
        <meshPhysicalMaterial color="#fff3ec" roughness={0.12} iridescence={1} clearcoat={1} />
      </Drifting>
      <Sparkles count={isMobile ? 90 : 240} />
    </Stage>
  )
}
