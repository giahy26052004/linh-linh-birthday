// Nhạc nền: file public/music.m4a, chỉ tải và phát sau khi khách chạm vào trang.
import { useSyncExternalStore } from 'react'

const VOLUME = 0.7
let audio: HTMLAudioElement | null = null
let ctx: AudioContext | null = null
let playing = false
let fade = 0
const listeners = new Set<() => void>()

function publish(value: boolean) {
  playing = value
  listeners.forEach((l) => l())
}

function fadeTo(target: number, done?: () => void) {
  clearInterval(fade)
  fade = window.setInterval(() => {
    const d = target - audio!.volume
    if (Math.abs(d) <= 0.05) {
      audio!.volume = target
      clearInterval(fade)
      done?.()
    } else audio!.volume += Math.sign(d) * 0.05
  }, 60)
}

export async function setMusic(on: boolean) {
  if (on) {
    if (!audio) {
      audio = new Audio('./music.m4a')
      audio.loop = true
      audio.volume = 0
    }
    ctx ??= new AudioContext()
    void ctx.resume()
    publish(true)
    try {
      await audio.play()
      fadeTo(VOLUME)
    } catch {
      publish(false)
    }
  } else if (audio) {
    publish(false)
    fadeTo(0, () => audio!.pause())
  }
}

export const useMusic = () =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => playing,
  )

/** Tiếng chuông nhỏ khi tương tác, chỉ kêu nếu khách đang bật nhạc. */
export function chime() {
  if (!ctx || !playing) return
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
