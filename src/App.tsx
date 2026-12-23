import { MotionConfig } from 'framer-motion'
import { Volume2, VolumeX } from 'lucide-react'
import Celebration from './components/Celebration'
import Countdown from './components/Countdown'
import Details from './components/Details'
import Hero from './components/Hero'
import { setMusic, useMusic } from './lib/music'

export default function App() {
  const music = useMusic()
  const toggle = () => void setMusic(!music)
  return (
    <MotionConfig reducedMotion="user">
      <button className="music" onClick={toggle} aria-pressed={music} aria-label={music ? 'Tắt nhạc nền' : 'Bật nhạc nền'}>
        {music ? <Volume2 size={18} /> : <VolumeX size={18} />}
        <span>{music ? 'Đang phát' : 'Bật nhạc'}</span>
      </button>
      <main>
        <Hero />
        <Details />
        <Countdown />
        <Celebration />
      </main>
      <footer>
        <p className="script">With love, Linh Linh ♡</p>
        <p className="powered">Powered by Netlify</p>
      </footer>
    </MotionConfig>
  )
}
