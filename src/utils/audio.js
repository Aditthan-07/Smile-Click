// Web Audio API synthesizer for camera sounds with zero external asset dependencies

let audioCtx = null

function getAudioContext() {
  if (typeof window === 'undefined') return null
  const AudioCtx = window.AudioContext || window.webkitAudioContext
  if (!AudioCtx) return null
  if (!audioCtx || audioCtx.state === 'closed') {
    audioCtx = new AudioCtx()
  }
  if (audioCtx.state === 'suspended') {
    Promise.resolve(audioCtx.resume()).catch(() => {})
  }
  return audioCtx
}

export function playBeep(freq = 660, duration = 0.08, type = 'sine') {
  try {
    const ctx = getAudioContext()
    if (!ctx) return

    const safeFreq = Math.max(20, Number(freq) || 660)
    const safeDuration = Math.max(0.01, Number(duration) || 0.08)

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = type
    osc.frequency.setValueAtTime(safeFreq, ctx.currentTime)

    gain.gain.setValueAtTime(0.2, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + safeDuration)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start()
    osc.stop(ctx.currentTime + safeDuration)
  } catch (err) {
    console.debug('Audio playback suppressed', err)
  }
}

export function playShutter() {
  try {
    const ctx = getAudioContext()
    if (!ctx) return

    // Create noise burst for shutter sound
    const bufferSize = ctx.sampleRate * 0.12
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1
    }

    const noise = ctx.createBufferSource()
    noise.buffer = buffer

    // Filter to simulate mechanical click
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(1200, ctx.currentTime)
    filter.Q.setValueAtTime(3, ctx.currentTime)

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0.4, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05)
    gain.gain.setValueAtTime(0.3, ctx.currentTime + 0.06)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12)

    noise.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)

    noise.start()
  } catch (err) {
    console.debug('Shutter sound suppressed', err)
  }
}
