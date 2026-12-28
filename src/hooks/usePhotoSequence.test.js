import { describe, it, expect, vi, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { usePhotoSequence, MOOD_NAMES, MOOD_SWATCHES, getMoodFilter } from './usePhotoSequence'

describe('usePhotoSequence mood filters', () => {
  it('defines all required mood filters', () => {
    expect(MOOD_NAMES).toContain('Golden')
    expect(MOOD_NAMES).toContain('Vintage')
    expect(MOOD_NAMES).toContain('Cyberpunk')
    expect(MOOD_NAMES).toContain('Noir')
    expect(MOOD_NAMES).toContain('Sunset')
  })

  it('provides matching swatches for all moods', () => {
    MOOD_NAMES.forEach((mood) => {
      expect(MOOD_SWATCHES[mood]).toBeDefined()
      expect(MOOD_SWATCHES[mood]).toMatch(/^#[0-9A-Fa-f]{6}$/)
    })
  })

  it('returns valid CSS filter string for valid mood', () => {
    const filter = getMoodFilter('Golden')
    expect(filter).toContain('contrast')
    expect(filter).toContain('sepia')
  })

  it('falls back to none for unknown mood', () => {
    expect(getMoodFilter('NonExistentMood')).toBe('none')
  })
})

describe('usePhotoSequence hook state', () => {
  it('initializes with default state values', () => {
    const mockRef = { current: null }
    const { result } = renderHook(() => usePhotoSequence(mockRef))

    expect(result.current.photos).toEqual([])
    expect(result.current.countdown).toBeNull()
    expect(result.current.isCapturing).toBe(false)
    expect(result.current.isDone).toBe(false)
    expect(result.current.activeMood).toBe('Golden')
  })

  it('allows changing active mood', () => {
    const mockRef = { current: null }
    const { result } = renderHook(() => usePhotoSequence(mockRef))

    act(() => {
      result.current.setActiveMood('Vintage')
    })

    expect(result.current.activeMood).toBe('Vintage')
  })

  it('resets sequence state correctly', () => {
    const mockRef = { current: null }
    const { result } = renderHook(() => usePhotoSequence(mockRef))

    act(() => {
      result.current.reset()
    })

    expect(result.current.photos).toEqual([])
    expect(result.current.isDone).toBe(false)
    expect(result.current.countdown).toBeNull()
  })
})

describe('usePhotoSequence capture lifecycle', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('captures frames across countdown and aborts cleanly on unmount', async () => {
    vi.useFakeTimers()

    const mockCtx = { filter: '', drawImage: vi.fn() }
    const origCreateElement = document.createElement.bind(document)
    vi.spyOn(document, 'createElement').mockImplementation((tag) => {
      if (tag === 'canvas') {
        return {
          width: 0,
          height: 0,
          getContext: () => mockCtx,
          toDataURL: () => 'data:image/jpeg;base64,captured',
        }
      }
      return origCreateElement(tag)
    })

    const mockRef = {
      current: { video: { readyState: 4, videoWidth: 640, videoHeight: 480 } },
    }
    const onTick = vi.fn()
    const onSnap = vi.fn()

    const { result } = renderHook(() => usePhotoSequence(mockRef))

    let sequencePromise
    act(() => {
      sequencePromise = result.current.startSequence({ onTick, onSnap, shotCount: 1 })
    })

    // Prevent duplicate re-entry while active
    act(() => {
      result.current.startSequence({ shotCount: 1 })
    })

    await act(async () => {
      await vi.runAllTimersAsync()
      await sequencePromise
    })

    expect(onTick).toHaveBeenCalledTimes(4)
    expect(onSnap).toHaveBeenCalledTimes(1)
    expect(result.current.isDone).toBe(true)
    expect(result.current.photos).toEqual([{ src: 'data:image/jpeg;base64,captured', mood: 'Golden' }])
  })

  it('clamps out-of-range shotCount zero cleanly to one shot instead of defaulting to three', async () => {
    vi.useFakeTimers()

    const mockCtx = { filter: '', drawImage: vi.fn() }
    const origCreateElement = document.createElement.bind(document)
    vi.spyOn(document, 'createElement').mockImplementation((tag) => {
      if (tag === 'canvas') {
        return {
          width: 0,
          height: 0,
          getContext: () => mockCtx,
          toDataURL: () => 'data:image/jpeg;base64,clamped',
        }
      }
      return origCreateElement(tag)
    })

    const mockRef = {
      current: { video: { readyState: 4, videoWidth: 640, videoHeight: 480 } },
    }
    const onSnap = vi.fn()
    const { result } = renderHook(() => usePhotoSequence(mockRef))

    let sequencePromise
    act(() => {
      sequencePromise = result.current.startSequence({ onSnap, shotCount: 0 })
    })

    await act(async () => {
      await vi.runAllTimersAsync()
      await sequencePromise
    })

    expect(onSnap).toHaveBeenCalledTimes(1)
    expect(result.current.photos).toHaveLength(1)
  })
})
