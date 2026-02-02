'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Team } from '@/types/database'

interface TeamSelectorProps {
  currentTeamId: string | null
  onTeamChange: (teamId: string) => void
}

export default function TeamSelector({ currentTeamId, onTeamChange }: TeamSelectorProps) {
  const [teams, setTeams] = useState<Team[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    async function fetchTeams() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data: memberships } = await supabase
        .from('team_members')
        .select('team_id')
        .eq('user_id', user.id)

      if (memberships && memberships.length > 0) {
        const teamIds = memberships.map(m => m.team_id)
        const { data: teamsData } = await supabase
          .from('teams')
          .select('*')
          .in('id', teamIds)

        if (teamsData) {
          setTeams(teamsData)
          if (!currentTeamId && teamsData.length > 0) {
            onTeamChange(teamsData[0].id)
          }
        }
      }
      setLoading(false)
    }

    fetchTeams()
  }, [supabase, currentTeamId, onTeamChange])

  if (loading) {
    return <div className="animate-pulse h-10 bg-gray-200 rounded-xl w-48" />
  }

  if (teams.length === 0) {
    return null
  }

  return (
    <select
      value={currentTeamId || ''}
      onChange={(e) => onTeamChange(e.target.value)}
      className="input-field max-w-xs"
    >
      {teams.map((team) => (
        <option key={team.id} value={team.id}>
          {team.name}
        </option>
      ))}
    </select>
  )
}
