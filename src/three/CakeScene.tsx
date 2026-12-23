import { useFrame, useThree } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { reducedMotion } from '../lib/env'
import Stage from './Stage'

const ring = (n: number, r: number) => Array.from({ length: n }, (_, i) => [Math.cos((i / n) * Math.PI * 2) * r, Math.sin((i / n) * Math.PI * 2) * r] as const)

function Tier({ y, r, h, color }: { y: number; r: number; h: number; color: string }) {
  return (
    <group position={[0, y, 0]}>
      <mesh>
        <cylinderGeometry args={[r, r, h, 64]} />
        <meshPhysicalMaterial color={color} roughness={0.45} sheen={0.8} sheenColor="#ffffff" />
      </mesh>
      {/* kem chảy */}
      <mesh position={[0, h / 2, 0]}>
        <cylinderGeometry args={[r + 0.025, r + 0.025, 0.09, 64]} />
        <meshPhysicalMaterial color="#fff4ec" roughness={0.3} clearcoat={0.6} />
      </mesh>
      {ring(Math.round(r * 16), r).map(([x, z], i) => (
        <mesh key={i} position={[x, h / 2 - 0.08 - (i % 3) * 0.045, z]} scale={[1, 1.4 + (i % 3) * 0.7, 1]}>
          <sphereGeometry args={[0.07, 12, 12]} />
          <meshPhysicalMaterial color="#fff4ec" roughness={0.3} clearcoat={0.6} />
        </mesh>
      ))}
      {ring(Math.round(r * 30), r + 0.02).map(([x, z], i) => (
        <mesh key={i} position={[x, -h / 2 + 0.06, z]}>
          <sphereGeometry args={[0.065, 14, 14]} />
          <meshPhysicalMaterial color="#fdf1ea" roughness={0.15} iridescence={1} clearcoat={1} />
        </mesh>
      ))}
    </group>
  )
}

function Candle({ x, z, lit, index }: { x: number; z: number; lit: boolean; index: number }) {
  const flame = useRef<THREE.Group>(null)
  const smoke = useRef<THREE.Mesh>(null)
  const state = useRef({ k: 1, out: -1 })
  const invalidate = useThree((s) => s.invalidate)
  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime
    const s = state.current
    if (!lit && s.out < 0) s.out = t + (reducedMotion ? 0 : index * 0.12) // tắt lần lượt
    if (lit) s.out = -1
    const goal = lit || t < s.out ? 1 : 0
    s.k = reducedMotion ? goal : THREE.MathUtils.damp(s.k, goal, 10, dt)
    const flicker = reducedMotion ? 1 : 1 + Math.sin(t * 13 + index * 2) * 0.09 + Math.sin(t * 7 + index) * 0.06
    flame.current!.scale.setScalar(Math.max(s.k * flicker, 0.001))
    const age = s.out < 0 ? -1 : t - s.out
    const m = smoke.current!
    m.visible = !reducedMotion && age > 0 && age < 2
    m.position.y = 0.55 + age * 0.45
    m.scale.setScalar(0.5 + age)
    ;(m.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.35 * (1 - age / 2))
    if (reducedMotion) invalidate()
  })
  return (
    <group position={[x, 1.55, z]}>
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.035, 0.035, 0.5, 12]} />
        <meshStandardMaterial color={index % 2 ? '#e8b7bf' : '#d8b36c'} metalness={0.4} roughness={0.3} />
      </mesh>
      <group ref={flame} position={[0, 0.6, 0]}>
        <mesh scale={[1, 2, 1]}>
          <sphereGeometry args={[0.05, 12, 12]} />
          <meshBasicMaterial color="#ffd27a" toneMapped={false} />
        </mesh>
        <mesh scale={[1, 1.6, 1]}>
          <sphereGeometry args={[0.12, 16, 16]} />
          <meshBasicMaterial color="#ffb066" transparent opacity={0.28} depthWrite={false} toneMapped={false} />
        </mesh>
      </group>
      <mesh ref={smoke} visible={false}>
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshBasicMaterial color="#9c8b8e" transparent depthWrite={false} />
      </mesh>
    </group>
  )
}

function Cake({ lit }: { lit: boolean }) {
  const g = useRef<THREE.Group>(null)
  const light = useRef<THREE.PointLight>(null)
  const width = useThree((s) => s.viewport.width)
  useFrame(({ clock }, dt) => {
    if (!reducedMotion) g.current!.rotation.y = clock.elapsedTime * 0.18
    light.current!.intensity = reducedMotion ? (lit ? 5 : 0) : THREE.MathUtils.damp(light.current!.intensity, lit ? 5 : 0, 2, dt)
  })
  return (
    <group position={[0, -0.75, 0]} scale={Math.min(1, width / 5.2)}>
      <group ref={g}>
        <mesh position={[0, -0.72, 0]}>
          <cylinderGeometry args={[2.05, 1.95, 0.12, 64]} />
          <meshStandardMaterial color="#d9b56d" metalness={0.9} roughness={0.25} />
        </mesh>
        <mesh position={[0, -1.02, 0]}>
          <cylinderGeometry args={[0.35, 0.9, 0.5, 40]} />
          <meshStandardMaterial color="#d9b56d" metalness={0.9} roughness={0.25} />
        </mesh>
        <Tier y={-0.2} r={1.6} h={0.9} color="#e27f95" />
        <Tier y={0.63} r={1.15} h={0.74} color="#f0aab7" />
        <Tier y={1.3} r={0.72} h={0.56} color="#d96a84" />
        {ring(5, 0.42).map(([x, z], i) => (
          <Candle key={i} index={i} x={x} z={z} lit={lit} />
        ))}
      </group>
      <pointLight ref={light} position={[0, 2.7, 0.3]} color="#ffb266" distance={7} />
    </group>
  )
}

export default function CakeScene({ lit }: { lit: boolean }) {
  return (
    <Stage light={0.6} className="cake-stage" camera={[0, 1.6, 7.6]}>
      <Cake lit={lit} />
    </Stage>
  )
}
