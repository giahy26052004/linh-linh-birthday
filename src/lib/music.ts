// Nhạc nền public/music.m4a: phát ngay khi vào trang, không có nút tắt (chủ tiệc yêu cầu).
let audio: HTMLAudioElement | null = null
let ctx: AudioContext | null = null

function play() {
  if (!audio) {
    audio = new Audio('./music.m4a')
    audio.loop = true
    audio.volume = 0.7
  }
  if (audio.paused) audio.play().catch(() => {}) // bị chặn thì chờ cú chạm đầu tiên
}

function unlock() {
  play()
  ctx ??= new AudioContext()
  void ctx.resume()
}

/**
 * Trình duyệt thường chặn tự phát có tiếng, nên thử phát ngay rồi phát lại ở mỗi lần khách chạm, bấm hoặc gõ phím.
 * Giữ nguyên các listener để nhạc chạy tiếp nếu bị cuộc gọi hay app khác ngắt.
 */
export function startMusic() {
  play()
  for (const type of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(type, unlock, { capture: true, passive: true })
}

/** Tiếng chuông nhỏ khi tương tác, chỉ kêu nếu khách đang bật nhạc. */
export function chime() {
  if (!ctx || !audio || audio.paused) return
  ;[1047, 1319, 1568].forEach((hz, i) => {
    const at = ctx!.currentTime + i * 0.09
    const osc = ctx!.createOscillator()
    const gain = ctx!.createGain()
    osc.frequency.value = hz
    gain.gain.setValueAtTime(0.08, at)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 1.1)
    osc.connect(gain).connect(ctx!.destination)
    osc.start(at)
    osc.stop(at + 1.2)
  })
}
