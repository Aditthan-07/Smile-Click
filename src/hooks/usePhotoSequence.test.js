import { describe, it, expect } from 'vitest'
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
