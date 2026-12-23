import { reducedMotion } from './env'

const COLORS = ['#e8a0ad', '#d9b56d', '#fff6f0', '#c96b7e', '#f4c9cf']

/** Pháo giấy ngắn trên canvas 2D, tự dọn sau khi rơi hết. */
export function confetti(x = innerWidth / 2, y = innerHeight / 2, count = 160) {
  if (reducedMotion) return
  const canvas = document.createElement('canvas')
  canvas.className = 'confetti'
  canvas.setAttribute('aria-hidden', 'true')
  canvas.width = innerWidth
  canvas.height = innerHeight
  document.body.append(canvas)
  const g = canvas.getContext('2d')!
  const parts = Array.from({ length: count }, (_, i) => {
    const a = Math.random() * Math.PI * 2
    const v = 3 + Math.random() * 9
    return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6, r: 4 + Math.random() * 5, a, c: COLORS[i % COLORS.length] }
  })
  const start = performance.now()
  let last = start
  const frame = (now: number) => {
    const t = now - start
    const k = Math.min((now - last) / 16.7, 3)
    last = now
    g.clearRect(0, 0, canvas.width, canvas.height)
    g.globalAlpha = Math.max(0, 1 - t / 2800)
    for (const p of parts) {
      p.vx *= 0.98 ** k
      p.vy = p.vy * 0.98 ** k + 0.25 * k
      p.x += p.vx * k
      p.y += p.vy * k
      p.a += 0.12 * k
      g.save()
      g.translate(p.x, p.y)
      g.rotate(p.a)
      g.fillStyle = p.c
      g.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2 + Math.abs(Math.sin(p.a)) * 3)
      g.restore()
    }
    if (t < 2800) requestAnimationFrame(frame)
    else canvas.remove()
  }
  requestAnimationFrame(frame)
}
