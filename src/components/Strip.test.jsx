import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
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
})
