'use client'

import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'
import TeamSelector from './TeamSelector'

interface HeaderProps {
  currentTeamId: string | null
  onTeamChange: (teamId: string) => void
}

export default function Header({ currentTeamId, onTeamChange }: HeaderProps) {
  const router = useRouter()
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    toast.success('Logged out successfully')
    router.push('/')
    router.refresh()
  }

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold text-primary">🎮 Gameify</h1>
          <TeamSelector currentTeamId={currentTeamId} onTeamChange={onTeamChange} />
        </div>
        <button
          onClick={handleLogout}
          className="text-gray-600 hover:text-gray-800 font-medium"
        >
          Sign Out
        </button>
      </div>
    </header>
  )
}
