import { AnimatePresence, motion } from 'framer-motion'
import { lazy, useEffect, useRef, useState } from 'react'
import { confetti } from '../lib/confetti'
import { chime } from '../lib/music'
import Dust from './Dust'
import Reveal from './Reveal'
import Safe from './Safe'

const CakeScene = lazy(() => import('../three/CakeScene'))

export default function Celebration() {
  const [lit, setLit] = useState(true)
  // chỉ tải bánh 3D khi khách cuộn tới gần
  const [near, setNear] = useState(false)
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '600px' })
    io.observe(ref.current!)
    return () => io.disconnect()
  }, [])

  const blow = () => {
    if (lit) {
      setTimeout(() => {
        confetti(innerWidth / 2, innerHeight * 0.55, 200)
        chime()
      }, 650)
    }
    setLit(!lit)
  }

  return (
    <section className="celebration" ref={ref}>
      <Dust />
      <div className="balloons" aria-hidden="true"><i /><i /><i /><i /></div>
      <Reveal>
        <p className="script title">Happy Birthday</p>
        <h2 className="section-title">LINH LINH</h2>
      </Reveal>
      <div className="cake-wrap">
        {near && (
          <Safe fallback={<p className="cake-emoji">🎂</p>}>
            <CakeScene lit={lit} />
          </Safe>
        )}
      </div>
      <button className="btn gold" onClick={blow}>{lit ? 'THỔI NẾN 🎂' : 'THẮP LẠI NẾN ✨'}</button>
      <div className="greeting-slot" aria-live="polite">
        <AnimatePresence>
          {!lit && (
            <motion.div className="greeting" initial={{ opacity: 0, y: 20, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} transition={{ delay: 0.7, duration: 0.8 }}>
              <p className="script">Chúc mừng sinh nhật Linh Linh!</p>
              <p>Tuổi mới luôn xinh đẹp, bình an và mọi điều ước đều thành hiện thực ♡</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  )
}
