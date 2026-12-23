import { useEffect, useState } from 'react'
import { END, START } from '../lib/event'
import Dust from './Dust'
import Reveal from './Reveal'

function useNow() {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    let id = 0
    const tick = () => {
      const t = Date.now()
      setNow(t)
      id = window.setTimeout(tick, 1000 - (t % 1000) + 5) // bám đúng ranh giới giây, không trôi
    }
    tick()
    return () => clearTimeout(id)
  }, [])
  return now
}

/** Một khối số lật kiểu flip clock: nửa trên cũ gập xuống, nửa dưới mới mở ra. */
function Flip({ value, label }: { value: number; label: string }) {
  const text = String(value).padStart(2, '0')
  const [{ cur, prev }, set] = useState({ cur: text, prev: text })
  if (cur !== text) set({ cur: text, prev: cur })
  return (
    <div className="flip-block">
      <div className="flip" aria-hidden="true">
        <div className="half top"><span>{cur}</span></div>
        <div className="half bottom"><span>{prev}</span></div>
        {cur !== prev && (
          <div key={cur}>
            <div className="half top leaf fold"><span>{prev}</span></div>
            <div className="half bottom leaf unfold"><span>{cur}</span></div>
          </div>
        )}
      </div>
      <p><span className="sr">{text} </span>{label}</p>
    </div>
  )
}

export default function Countdown() {
  const now = useNow()
  const left = Math.max(0, Math.ceil((START - now) / 1000))
  return (
    <section className="countdown">
      <Dust count={14} />
      <Reveal>
        <h2 className="section-title">ĐẾM NGƯỢC ĐẾN BUỔI TIỆC</h2>
        {now < START ? (
          <div className="clock" role="timer">
            <Flip value={Math.floor(left / 86400)} label="Ngày" />
            <Flip value={Math.floor(left / 3600) % 24} label="Giờ" />
            <Flip value={Math.floor(left / 60) % 60} label="Phút" />
            <Flip value={left % 60} label="Giây" />
          </div>
        ) : now < END ? (
          <div className="state live">
            <p className="script">Tiệc đã bắt đầu!</p>
            <p>Cùng nâng ly chúc mừng Linh Linh nào 🥂</p>
          </div>
        ) : (
          <div className="state">
            <p className="wish-line">Cảm ơn bạn đã cùng Linh Linh tạo nên những khoảnh khắc đáng nhớ ♡</p>
          </div>
        )}
      </Reveal>
    </section>
  )
}
