import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import Studio from './Studio'

vi.mock('react-webcam', async () => {
  const React = await import('react')
  const MockWebcam = React.forwardRef(function MockWebcam({ onUserMedia }, ref) {
    React.useImperativeHandle(ref, () => ({ video: null }))
    React.useEffect(() => {
      onUserMedia?.()
    }, [onUserMedia])
    return <div data-testid="mock-webcam" />
  })
  return { default: MockWebcam }
})

describe('Studio component', () => {
  it('toggles sound mute, shot counts, mood filters, and handles Escape exit', () => {
    const onExit = vi.fn()
    render(<Studio onExit={onExit} />)

    const soundBtn = screen.getByRole('button', { name: /Mute sound effects/i })
    fireEvent.click(soundBtn)
    expect(screen.getByRole('button', { name: /Enable sound effects/i })).toBeInTheDocument()

    const fourShots = screen.getByRole('button', { name: '4 Shots' })
    fireEvent.click(fourShots)
    expect(fourShots).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('Take 4 Shots')).toBeInTheDocument()

    fireEvent.keyDown(window, { key: 'm' })
    const dreamyMood = screen.getByRole('button', { name: /Dreamy/i })
    expect(dreamyMood).toHaveAttribute('aria-pressed', 'true')

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(onExit).toHaveBeenCalledTimes(1)
  })
})
