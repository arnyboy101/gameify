'use client'

import { useState, useEffect, createContext, useContext } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Navigation from '@/components/Navigation'
import Header from '@/components/Header'

interface TeamContextType {
  currentTeamId: string | null
  setCurrentTeamId: (id: string) => void
}

const TeamContext = createContext<TeamContextType>({
  currentTeamId: null,
  setCurrentTeamId: () => {},
})

export const useTeam = () => useContext(TeamContext)

export default function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [currentTeamId, setCurrentTeamId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    async function checkAuth() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }

      // Load team from localStorage
      const savedTeamId = localStorage.getItem('currentTeamId')
      if (savedTeamId) {
        setCurrentTeamId(savedTeamId)
      }
      setLoading(false)
    }

    checkAuth()
  }, [supabase, router])

  const handleTeamChange = (teamId: string) => {
    setCurrentTeamId(teamId)
    localStorage.setItem('currentTeamId', teamId)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    )
  }

  return (
    <TeamContext.Provider value={{ currentTeamId, setCurrentTeamId: handleTeamChange }}>
      <div className="min-h-screen flex flex-col md:flex-row">
        <div className="hidden md:block">
          <Navigation />
        </div>
        <div className="flex-1 flex flex-col pb-20 md:pb-0">
          <Header currentTeamId={currentTeamId} onTeamChange={handleTeamChange} />
          <main className="flex-1 p-6">
            {children}
          </main>
        </div>
        <div className="md:hidden">
          <Navigation />
        </div>
      </div>
    </TeamContext.Provider>
  )
}
