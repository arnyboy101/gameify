import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import Navigation from '@/components/Navigation'

describe('Navigation', () => {
  it('renders all navigation items', () => {
    render(<Navigation />)

    expect(screen.getByText('Tasks')).toBeInTheDocument()
    expect(screen.getByText('Team')).toBeInTheDocument()
    expect(screen.getByText('Ranking')).toBeInTheDocument()
    expect(screen.getByText('Rewards')).toBeInTheDocument()
    expect(screen.getByText('Profile')).toBeInTheDocument()
  })

  it('renders correct href for each link', () => {
    render(<Navigation />)

    expect(screen.getByRole('link', { name: /Tasks/i })).toHaveAttribute('href', '/tasks')
    expect(screen.getByRole('link', { name: /Team/i })).toHaveAttribute('href', '/team')
    expect(screen.getByRole('link', { name: /Ranking/i })).toHaveAttribute('href', '/leaderboard')
    expect(screen.getByRole('link', { name: /Rewards/i })).toHaveAttribute('href', '/rewards')
    expect(screen.getByRole('link', { name: /Profile/i })).toHaveAttribute('href', '/profile')
  })

  it('applies active class to current route', () => {
    // usePathname is mocked to return '/tasks' in vitest.setup.ts
    render(<Navigation />)

    const tasksLink = screen.getByRole('link', { name: /Tasks/i })
    expect(tasksLink.className).toContain('nav-link-active')

    const rewardsLink = screen.getByRole('link', { name: /Rewards/i })
    expect(rewardsLink.className).toContain('nav-link-inactive')
  })
})
