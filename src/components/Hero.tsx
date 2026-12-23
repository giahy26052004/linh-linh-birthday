import { motion, useMotionValue, useSpring } from 'framer-motion'
import { lazy, useState, type PointerEvent } from 'react'
import { confetti } from '../lib/confetti'
import { isMobile, reducedMotion } from '../lib/env'
import { chime, setMusic } from '../lib/music'
import Safe from './Safe'

const HeroScene = lazy(() => import('../three/HeroScene'))

const up = (delay: number) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 1, ease: [0.22, 1, 0.36, 1] as const },
})

export default function Hero() {
  const [opening, setOpening] = useState(false)
  const rx = useSpring(useMotionValue(0), { stiffness: 60, damping: 14 })
  const ry = useSpring(useMotionValue(0), { stiffness: 60, damping: 14 })

  const tilt = (e: PointerEvent) => {
    if (isMobile || reducedMotion) return
    ry.set((e.clientX / innerWidth - 0.5) * 12)
    rx.set(-(e.clientY / innerHeight - 0.5) * 9)
  }

  const open = () => {
    if (opening) return
    setOpening(true)
    void setMusic(true) // mở thiệp là thao tác của khách nên trình duyệt cho phát
    chime()
    confetti(innerWidth / 2, innerHeight * 0.68, 120)
    setTimeout(
      () => {
        document.getElementById('thiep')!.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' })
        setOpening(false)
      },
      reducedMotion ? 0 : 1100,
    )
  }

  return (
    <header className="hero" onPointerMove={tilt}>
      <div className="rays" aria-hidden="true" />
      <Safe>
        <HeroScene />
      </Safe>
      <motion.div
        className="card-rise"
        initial={{ opacity: 0, y: 90, scale: 0.82, rotateX: 22 }}
        animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
        transition={{ delay: 1.1, duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.div className="tilt" style={{ rotateX: rx, rotateY: ry }}>
          <motion.div
            className="float"
            animate={opening ? { rotateY: 360, scale: [1, 1.07, 1] } : { rotateY: 0, scale: 1 }}
            transition={opening ? { duration: 1.1, ease: 'easeInOut' } : { duration: 0 }}
          >
            <div className="invite">
              <motion.p className="eyebrow" {...up(1.9)}>TRÂN TRỌNG KÍNH MỜI</motion.p>
              <motion.p className="kicker" {...up(2.2)}>Birthday Celebration</motion.p>
              <h1>
                <motion.span
                  initial={{ opacity: 0, clipPath: 'inset(-20% 100% -20% 0)', filter: 'blur(8px)' }}
                  animate={{ opacity: 1, clipPath: 'inset(-20% -10% -20% 0)', filter: 'blur(0px)' }}
                  transition={{ delay: 2.6, duration: 1.8, ease: 'easeInOut' }}
                >
                  Linh Linh
                </motion.span>
              </h1>
              <motion.p className="save" {...up(3.7)}>Save the date ♡</motion.p>
              <motion.p className="hero-date" {...up(3.9)}>26 · 12 · 2026</motion.p>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
      <motion.button className="btn gold open" onClick={open} {...up(4.1)}>MỞ THIỆP MỜI ♡</motion.button>
    </header>
  )
}
