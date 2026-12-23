import { MotionConfig } from 'framer-motion'
import Celebration from './components/Celebration'
import Countdown from './components/Countdown'
import Details from './components/Details'
import Hero from './components/Hero'

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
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
