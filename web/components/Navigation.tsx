'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const navItems = [
  { href: '/tasks', label: 'Tasks', icon: '✅' },
  { href: '/team', label: 'Team', icon: '👥' },
  { href: '/leaderboard', label: 'Ranking', icon: '🏆' },
  { href: '/rewards', label: 'Rewards', icon: '🎁' },
  { href: '/profile', label: 'Profile', icon: '👤' },
]

export default function Navigation() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-2 md:relative md:border-t-0 md:border-r md:h-screen md:w-64 md:flex-shrink-0">
      <div className="flex justify-around md:flex-col md:gap-2 md:pt-8">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-link ${isActive ? 'nav-link-active' : 'nav-link-inactive'} md:flex-row md:justify-start md:px-4 md:py-3 md:gap-3`}
            >
              <span className="text-xl">{item.icon}</span>
              <span className="text-xs md:text-base">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
