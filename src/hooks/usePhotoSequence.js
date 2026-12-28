import { useState, useCallback, useEffect, useRef } from 'react'

const MOODS = {
  Golden: 'contrast(1.05) sepia(0.35) saturate(1.2) brightness(1.1) hue-rotate(-5deg)',
  Dreamy: 'brightness(1.15) saturate(0.7) blur(0.4px)',
  Vivid:  'saturate(2.2) contrast(1.1) brightness(1.05)',
  Noir:   'grayscale(1) contrast(1.05) brightness(1.05)',
  Arctic: 'saturate(0.6) hue-rotate(190deg) brightness(1.1)',
  Lush:   'hue-rotate(80deg) saturate(1.6) brightness(1.05)',
  Dusk:   'sepia(0.5) hue-rotate(320deg) saturate(1.4) brightness(0.95)',
  Vintage: 'sepia(0.45) contrast(0.95) brightness(1.08) saturate(1.15)',
  Cyberpunk: 'hue-rotate(145deg) saturate(2.2) contrast(1.25) brightness(1.05)',
  Sunset: 'sepia(0.3) saturate(1.8) hue-rotate(345deg) brightness(1.02)',
  Monochrome: 'grayscale(1) contrast(1.45) brightness(1.02)',
  Pastel: 'brightness(1.22) saturate(0.85) contrast(0.92)',
}

export const MOOD_SWATCHES = {
  Golden: '#E8A838',
  Dreamy: '#CDB4DB',
  Vivid: '#FF6B6B',
  Noir: '#495057',
  Arctic: '#4CC9F0',
  Lush: '#52B788',
  Dusk: '#7209B7',
  Vintage: '#D4A373',
  Cyberpunk: '#00F0FF',
  Sunset: '#F77F00',
  Monochrome: '#111111',
  Pastel: '#FFC6FF',
}

const delay = (ms) => new Promise((r) => setTimeout(r, ms))

export const MOOD_NAMES = Object.keys(MOODS)

export const getMoodFilter = (mood) => MOODS[mood] ?? 'none'

export function usePhotoSequence(webcamRef) {
  const [photos, setPhotos] = useState([])
  const [countdown, setCountdown] = useState(null)
  const [isCapturing, setIsCapturing] = useState(false)
  const [isDone, setIsDone] = useState(false)
  const [activeMood, setActiveMood] = useState('Golden')
  const isCapturingRef = useRef(false)
  const cancelledRef = useRef(false)

  useEffect(() => {
    cancelledRef.current = false
    return () => {
      cancelledRef.current = true
    }
  }, [])

  const captureFrame = useCallback((mood) => {
    const video = webcamRef.current?.video
    if (!video || video.readyState < 2 || !video.videoWidth || !video.videoHeight) return null

    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    ctx.filter = getMoodFilter(mood)
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/jpeg', 0.92)
  }, [webcamRef])

  const startSequence = useCallback(async (options = {}) => {
    if (isCapturingRef.current) return
    const { onTick, onSnap, shotCount = 3 } = options
    const parsedShots = Number(shotCount)
    const safeShots = Number.isFinite(parsedShots)
      ? Math.max(1, Math.min(8, Math.trunc(parsedShots)))
      : 3

    cancelledRef.current = false
    isCapturingRef.current = true
    setIsCapturing(true)
    setPhotos([])
    setIsDone(false)

    const captured = []

    try {
      for (let i = 0; i < safeShots; i++) {
        for (const label of ['3', '2', '1', '😄']) {
          if (cancelledRef.current) return
          setCountdown(label)
          if (onTick) onTick(label)
          await delay(label === '😄' ? 600 : 900)
        }
        if (cancelledRef.current) return
        if (onSnap) onSnap()
        const src = captureFrame(activeMood)
        if (src) captured.push({ src, mood: activeMood })
        setCountdown(null)
        await delay(400)
      }

      if (!cancelledRef.current) {
        setPhotos(captured)
        setIsDone(true)
      }
    } finally {
      isCapturingRef.current = false
      if (!cancelledRef.current) {
        setIsCapturing(false)
        setCountdown(null)
      }
    }
  }, [activeMood, captureFrame])

  const reset = useCallback(() => {
    cancelledRef.current = true
    isCapturingRef.current = false
    setPhotos([])
    setIsDone(false)
    setIsCapturing(false)
    setCountdown(null)
  }, [])

  return {
    photos,
    countdown,
    isCapturing,
    isDone,
    activeMood,
    setActiveMood,
    startSequence,
    reset,
  }
}
