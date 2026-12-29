import { useEffect, useState } from 'react'

const PLAY_MS = 2000      // how long the video plays before the site shows
const MAX_WAIT_MS = 4000  // give up if the video is slow or blocked

function shouldShowIntro() {
  // Only when someone arrives on the home page, once per browser tab
  if (window.location.pathname !== '/') return false
  try {
    return sessionStorage.getItem('introSeen') !== '1'
  } catch {
    return true
  }
}

export default function IntroVideo() {
  const [visible, setVisible] = useState(shouldShowIntro)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!visible) return
    const timer = window.setTimeout(
      () => setVisible(false),
      playing ? PLAY_MS : MAX_WAIT_MS
    )
    return () => window.clearTimeout(timer)
  }, [visible, playing])

  useEffect(() => {
    if (visible) return
    try {
      sessionStorage.setItem('introSeen', '1')
    } catch {
      // storage unavailable: the intro may show again
    }
  }, [visible])

  if (!visible) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-brand-cream">
      <video
        src="/intro.mp4"
        autoPlay
        muted
        playsInline
        preload="auto"
        onPlaying={() => setPlaying(true)}
        onError={() => setVisible(false)}
        className="h-full w-full object-contain"
      />
      <button
        type="button"
        onClick={() => setVisible(false)}
        className="absolute bottom-6 right-6 rounded-full bg-white/80 px-4 py-2 text-sm text-brown-dark"
      >
        Skip
      </button>
    </div>
  )
}