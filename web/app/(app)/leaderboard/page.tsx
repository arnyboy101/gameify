'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useTeam } from '../layout'
import { TeamMemberWithUser } from '@/types/database'

export default function LeaderboardPage() {
  const { currentTeamId } = useTeam()
  const [members, setMembers] = useState<TeamMemberWithUser[]>([])
  const [loading, setLoading] = useState(true)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    async function getCurrentUser() {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) setCurrentUserId(user.id)
    }
    getCurrentUser()
  }, [supabase])

  useEffect(() => {
    if (currentTeamId) {
      fetchLeaderboard()

      // Set up real-time subscription
      const channel = supabase
        .channel('leaderboard-changes')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'team_members',
            filter: `team_id=eq.${currentTeamId}`,
          },
          () => {
            fetchLeaderboard()
          }
        )
        .subscribe()

      return () => {
        supabase.removeChannel(channel)
      }
    }
  }, [currentTeamId])

  async function fetchLeaderboard() {
    if (!currentTeamId) return

    const { data, error } = await supabase
      .from('team_members')
      .select(`
        *,
        users (*)
      `)
      .eq('team_id', currentTeamId)
      .order('points', { ascending: false })

    if (data) {
      setMembers(data as TeamMemberWithUser[])
    }
    setLoading(false)
  }

  function getRankBadge(rank: number) {
    switch (rank) {
      case 1:
        return '🥇'
      case 2:
        return '🥈'
      case 3:
        return '🥉'
      default:
        return `#${rank}`
    }
  }

  function getRankStyle(rank: number) {
    switch (rank) {
      case 1:
        return 'bg-yellow-100 border-yellow-400'
      case 2:
        return 'bg-gray-100 border-gray-400'
      case 3:
        return 'bg-orange-100 border-orange-400'
      default:
        return 'bg-white border-gray-200'
    }
  }

  if (!currentTeamId) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 mb-4">Please select a team first</p>
        <a href="/dashboard" className="btn-primary">Go to Dashboard</a>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-600">Loading leaderboard...</div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">🏆 Leaderboard</h1>

      {members.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-6xl mb-4">🏆</div>
          <h2 className="text-xl font-semibold mb-2">No rankings yet</h2>
          <p className="text-gray-600">
            Complete tasks to earn points and climb the leaderboard!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {members.map((member, index) => {
            const rank = index + 1
            const isCurrentUser = member.user_id === currentUserId
            return (
              <div
                key={member.id}
                className={`card flex items-center justify-between border-2 ${getRankStyle(rank)} ${
                  isCurrentUser ? 'ring-2 ring-primary ring-offset-2' : ''
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className="text-3xl font-bold w-12 text-center">
                    {getRankBadge(rank)}
                  </div>
                  <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center text-xl">
                    {member.users.username?.charAt(0).toUpperCase() || '?'}
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">
                      {member.users.username}
                      {isCurrentUser && (
                        <span className="ml-2 text-sm text-primary">(You)</span>
                      )}
                    </h3>
                    <p className="text-gray-500 text-sm capitalize">{member.role}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold text-primary">{member.points}</p>
                  <p className="text-sm text-gray-500">points</p>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
