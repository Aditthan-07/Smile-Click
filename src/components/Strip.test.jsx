import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import Strip from './Strip'

describe('Strip component', () => {
  const mockPhotos = [
    { src: 'data:image/jpeg;base64,sample1', mood: 'Golden' },
    { src: 'data:image/jpeg;base64,sample2', mood: 'Golden' },
    { src: 'data:image/jpeg;base64,sample3', mood: 'Golden' },
  ]

  it('renders photo strip frames and header', () => {
    render(<Strip photos={mockPhotos} onReshoot={() => {}} />)
    expect(screen.getByText('Your strip is ready!')).toBeInTheDocument()
    expect(screen.getByText('SmileClick')).toBeInTheDocument()
    expect(screen.getAllByRole('img')).toHaveLength(3)
  })

  it('renders theme selector and download buttons', () => {
    render(<Strip photos={mockPhotos} onReshoot={() => {}} />)
    expect(screen.getByRole('button', { name: /Download/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Reshoot/i })).toBeInTheDocument()
    expect(screen.getByText('Plum Classic')).toBeInTheDocument()
  })

  it('supports layout switching, themes, stickers, and custom captions', () => {
    const { container } = render(<Strip photos={mockPhotos} onReshoot={() => {}} />)

    const gridBtn = screen.getByRole('button', { name: /Grid Collage/i })
    fireEvent.click(gridBtn)
    expect(gridBtn).toHaveAttribute('aria-pressed', 'true')
    expect(container.querySelector('.strip--grid')).toBeInTheDocument()

    const noirBtn = screen.getByRole('button', { name: /Midnight Noir/i })
    fireEvent.click(noirBtn)
    expect(noirBtn).toHaveAttribute('aria-pressed', 'true')

    const heartSticker = screen.getByRole('button', { name: /Love/i })
    fireEvent.click(heartSticker)
    expect(heartSticker).toHaveAttribute('aria-pressed', 'true')

    const captionInput = screen.getByLabelText(/Custom Keepsake Note/i)
    fireEvent.change(captionInput, { target: { value: 'Memories 2026' } })
    expect(screen.getByText('"Memories 2026"')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /Snap #/i })).toHaveLength(3)
  })
})
