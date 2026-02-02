'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'
import { Team } from '@/types/database'

export default function DashboardPage() {
  const [teams, setTeams] = useState<Team[]>([])
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [newTeamName, setNewTeamName] = useState('')
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    fetchTeams()
  }, [])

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
        .order('created_at', { ascending: false })

      if (teamsData) {
        setTeams(teamsData)
      }
    }
    setLoading(false)
  }

  async function createTeam() {
    if (!newTeamName.trim()) {
      toast.error('Please enter a team name')
      return
    }

    setCreating(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // Create team
    const { data: team, error: teamError } = await supabase
      .from('teams')
      .insert({
        name: newTeamName.trim(),
        created_by: user.id,
      })
      .select()
      .single()

    if (teamError) {
      toast.error('Failed to create team')
      setCreating(false)
      return
    }

    // Add creator as admin member
    const { error: memberError } = await supabase
      .from('team_members')
      .insert({
        team_id: team.id,
        user_id: user.id,
        role: 'admin',
        points: 0,
      })

    if (memberError) {
      toast.error('Failed to add you to the team')
      setCreating(false)
      return
    }

    toast.success('Team created!')
    setNewTeamName('')
    setShowCreateModal(false)
    setCreating(false)
    fetchTeams()

    // Set as current team and navigate to tasks
    localStorage.setItem('currentTeamId', team.id)
    router.push('/tasks')
  }

  function selectTeam(teamId: string) {
    localStorage.setItem('currentTeamId', teamId)
    router.push('/tasks')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-600">Loading teams...</div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Your Teams</h1>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-primary"
        >
          + Create Team
        </button>
      </div>

      {teams.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-6xl mb-4">👥</div>
          <h2 className="text-xl font-semibold mb-2">No teams yet</h2>
          <p className="text-gray-600 mb-6">
            Create a team to start tracking tasks and earning points!
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary"
          >
            Create Your First Team
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {teams.map((team) => (
            <button
              key={team.id}
              onClick={() => selectTeam(team.id)}
              className="card text-left hover:shadow-xl transition-shadow cursor-pointer"
            >
              <h3 className="text-xl font-semibold mb-2">{team.name}</h3>
              <p className="text-gray-500 text-sm">
                Created {new Date(team.created_at).toLocaleDateString()}
              </p>
            </button>
          ))}
        </div>
      )}

      {/* Create Team Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="card w-full max-w-md">
            <h2 className="text-2xl font-bold mb-6">Create New Team</h2>
            <input
              type="text"
              value={newTeamName}
              onChange={(e) => setNewTeamName(e.target.value)}
              placeholder="Team name"
              className="input-field mb-4"
              autoFocus
            />
            <div className="flex gap-3">
              <button
                onClick={() => setShowCreateModal(false)}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                onClick={createTeam}
                disabled={creating}
                className="btn-primary flex-1"
              >
                {creating ? 'Creating...' : 'Create Team'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
