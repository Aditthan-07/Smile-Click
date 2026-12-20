import { describe, it, expect, vi, afterEach } from 'vitest'
import { playBeep, playShutter } from './audio'

describe('Web Audio synthesizer utilities', () => {
  const originalAudioContext = window.AudioContext

  afterEach(() => {
    window.AudioContext = originalAudioContext
    vi.restoreAllMocks()
  })

  it('no-ops safely when AudioContext is unavailable', () => {
    window.AudioContext = undefined
    expect(() => playBeep()).not.toThrow()
    expect(() => playShutter()).not.toThrow()
  })

  it('plays synthesized beep and handles suspended resume rejection gracefully', () => {
    const startMock = vi.fn()
    const stopMock = vi.fn()
    const setValueAtTime = vi.fn()
    const exponentialRampToValueAtTime = vi.fn()

    class MockAudioContext {
      constructor() {
        this.state = 'suspended'
        this.currentTime = 1
        this.sampleRate = 44100
        this.destination = {}
      }
      resume() {
        return Promise.reject(new Error('Autoplay blocked'))
      }
      createOscillator() {
        return {
          type: 'sine',
          frequency: { setValueAtTime },
          connect: vi.fn(),
          start: startMock,
          stop: stopMock,
        }
      }
      createGain() {
        return {
          gain: { setValueAtTime, exponentialRampToValueAtTime },
          connect: vi.fn(),
        }
      }
      createBuffer() {
        return { getChannelData: () => new Float32Array(5292) }
      }
      createBufferSource() {
        return { buffer: null, connect: vi.fn(), start: startMock }
      }
      createBiquadFilter() {
        return {
          type: 'bandpass',
          frequency: { setValueAtTime },
          Q: { setValueAtTime },
          connect: vi.fn(),
        }
      }
    }

    window.AudioContext = MockAudioContext

    expect(() => playBeep(-10, -5, 'triangle')).not.toThrow()
    expect(startMock).toHaveBeenCalled()
    expect(stopMock).toHaveBeenCalledWith(1.01)

    expect(() => playShutter()).not.toThrow()
    expect(startMock).toHaveBeenCalledTimes(2)
  })
})
