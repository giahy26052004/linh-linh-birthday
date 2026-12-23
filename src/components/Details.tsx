import { CalendarPlus, MapPin } from 'lucide-react'
import { CALENDAR_URL, MAPS_URL } from '../lib/event'
import Dust from './Dust'
import Reveal from './Reveal'

/** Lịch để bàn 3D của tháng 12/2026 (ngày 1 là thứ Ba). */
function Calendar() {
  return (
    <div className="calendar" role="img" aria-label="Lịch tháng 12 năm 2026, khoanh ngày 26, Thứ Bảy">
      <div className="rings"><i /><i /><i /><i /></div>
      <p>Tháng 12 · 2026</p>
      <div className="grid">
        {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d) => <b key={d}>{d}</b>)}
        <span />
        {Array.from({ length: 31 }, (_, i) => (
          <span key={i} className={i === 25 ? 'day' : undefined}>{i + 1}</span>
        ))}
      </div>
    </div>
  )
}

function Venue() {
  return (
    <svg className="venue" viewBox="0 0 200 110" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M30 58 100 22l70 36M42 55v40M158 55v40M20 96h160M80 96V72a20 20 0 0 1 40 0v24M58 66h12v14H58zM130 66h12v14h-12z" />
        <path d="M22 96c-8-14-4-28 0-32 4 4 8 18 0 32M178 96c-8-14-4-28 0-32 4 4 8 18 0 32M30 58q35 12 70 0t70 0" />
      </g>
      <path d="M100 4c-6 0-10 4-10 10 0 7 10 15 10 15s10-8 10-15c0-6-4-10-10-10Zm0 13a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7Z" fill="currentColor" />
    </svg>
  )
}

export default function Details() {
  return (
    <section id="thiep" className="details">
      <Dust />
      <Reveal className="paper">
        <div className="paper-frame">
          <p className="eyebrow">TRÂN TRỌNG KÍNH MỜI</p>
          <p className="kicker">Birthday Celebration</p>
          <h2 className="name">Linh Linh</h2>
          <p className="save">Save the date ♡</p>

          <Reveal className="when">
            <Calendar />
            <div>
              <div className="date" aria-label="26 tháng 12 năm 2026"><span>12</span><span className="big">26</span><span>2026</span></div>
              <p className="weekday">THỨ BẢY · 26.12.2026</p>
              <p className="time">18:00</p>
              <a className="btn" href={CALENDAR_URL} target="_blank" rel="noopener noreferrer"><CalendarPlus size={17} /> THÊM VÀO LỊCH</a>
            </div>
          </Reveal>

          <Reveal className="where">
            <Venue />
            <h3 className="eyebrow">ĐỊA ĐIỂM</h3>
            <p className="place">Già Làng</p>
            <p className="alias">(Gia Hân)</p>
            <p>Đường Ngô Quyền nối dài, Khu phố 3<br />Phường Phú Tân, Bến Tre</p>
            <div className="guide">
              <h4>Chỉ lối để không bị lạc</h4>
              <ol>
                <li><span>Đi theo <b>Đại lộ Đồng Khởi</b></span></li>
                <li><span><b>Rẽ phải</b> vào đường kết nối</span></li>
                <li><span>Đi thẳng đến <b>Cafe Làng Văn – Vườn Đá</b></span></li>
                <li><span>Từ đây, rẽ vào đường bên trong đến <b>Già Làng (Gia Hân)</b></span></li>
              </ol>
            </div>
            <a className="map" href="./ban-do.jpg" target="_blank" rel="noopener">
              <img src="./ban-do.jpg" width="1199" height="1185" loading="lazy" alt="Bản đồ đường đến Già Làng: từ Đại lộ Đồng Khởi rẽ phải vào đường kết nối, đi thẳng đến cafe Làng Văn – Vườn Đá rồi rẽ vào đường bên trong" />
              <span>Chạm vào bản đồ để phóng to</span>
            </a>
            <a className="btn gold" href={MAPS_URL} target="_blank" rel="noopener noreferrer"><MapPin size={17} /> XEM ĐƯỜNG ĐI</a>
          </Reveal>

          <Reveal className="wish">
            <p>Sự hiện diện của bạn là món quà tuyệt vời nhất.</p>
            <p>Hẹn gặp bạn trong một buổi tối thật nhiều niềm vui và những khoảnh khắc đáng nhớ!</p>
          </Reveal>
        </div>
      </Reveal>
    </section>
  )
}
