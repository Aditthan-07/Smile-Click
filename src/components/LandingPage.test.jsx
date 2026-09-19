import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import LandingPage from './LandingPage'

describe('LandingPage component', () => {
  it('renders title wordmark and headline correctly', () => {
    render(<LandingPage />)
    expect(screen.getByText('Every smile')).toBeInTheDocument()
    expect(screen.getByText('tells a story.')).toBeInTheDocument()
    expect(screen.getByText(/Your digital photo booth/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Open the Booth/i })).toBeInTheDocument()
  })

  it('renders brand footer with current year', () => {
    render(<LandingPage />)
    expect(screen.getByText(String(new Date().getFullYear()))).toBeInTheDocument()
  })
})
