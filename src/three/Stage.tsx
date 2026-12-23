import { Canvas, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { isMobile, reducedMotion } from '../lib/env'

/** Môi trường phản chiếu tạo tại chỗ để ngọc trai, vàng, bóng bay có ánh mà không tải HDR. */
function Studio({ light }: { light: number }) {
  const { gl, scene, invalidate } = useThree()
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const room = new RoomEnvironment()
    const target = pmrem.fromScene(room, 0.04)
    scene.environment = target.texture
    scene.environmentIntensity = 0.65 * light
    invalidate()
    return () => {
      scene.environment = null
      target.dispose()
      pmrem.dispose()
    }
  }, [gl, scene, invalidate, light])
  return (
    <>
      <ambientLight intensity={0.5 * light} color="#fff0ee" />
      <directionalLight position={[4, 6, 5]} intensity={1.4 * light} color="#ffe2b8" />
      <directionalLight position={[-6, 1, 2]} intensity={0.6 * light} color="#ffc4d4" />
    </>
  )
}

/** Canvas chỉ render khi đang nằm trong màn hình. */
export default function Stage({ children, camera, className, light = 1 }: { children: ReactNode; camera: [number, number, number]; className: string; light?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(true)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    io.observe(ref.current!)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} className={className} aria-hidden="true">
      <Canvas
        dpr={[1, isMobile ? 1.4 : 1.8]}
        camera={{ position: camera, fov: 40 }}
        gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
        frameloop={reducedMotion ? 'demand' : visible ? 'always' : 'never'}
      >
        <Studio light={light} />
        {children}
      </Canvas>
    </div>
  )
}
