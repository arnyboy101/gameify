'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useTeam } from '../layout'
import toast from 'react-hot-toast'
import { User, Team } from '@/types/database'

interface TeamStats {
  team: Team
  points: number
  role: string
}

export default function ProfilePage() {
  const { currentTeamId } = useTeam()
  const [user, setUser] = useState<User | null>(null)
  const [teamStats, setTeamStats] = useState<TeamStats[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [username, setUsername] = useState('')
  const [saving, setSaving] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    fetchProfile()
  }, [])

  async function fetchProfile() {
    const { data: { user: authUser } } = await supabase.auth.getUser()
    if (!authUser) {
      router.push('/login')
      return
    }

    // Fetch user profile
    const { data: userData } = await supabase
      .from('users')
      .select('*')
      .eq('id', authUser.id)
      .single()

    if (userData) {
      setUser(userData)
      setUsername(userData.username)
    }

    // Fetch team memberships with team data
    const { data: memberships } = await supabase
      .from('team_members')
      .select(`
        points,
        role,
        teams (*)
      `)
      .eq('user_id', authUser.id)

    if (memberships) {
      const stats: TeamStats[] = memberships.map((m: any) => ({
        team: m.teams,
        points: m.points,
        role: m.role,
      }))
      setTeamStats(stats)
    }

    setLoading(false)
  }

  async function updateProfile() {
    if (!username.trim()) {
      toast.error('Username cannot be empty')
      return
    }

    setSaving(true)
    const { data: { user: authUser } } = await supabase.auth.getUser()
    if (!authUser) return

    const { error } = await supabase
      .from('users')
      .update({ username: username.trim() })
      .eq('id', authUser.id)

    if (error) {
      toast.error('Failed to update profile')
      setSaving(false)
      return
    }

    toast.success('Profile updated!')
    setEditing(false)
    setSaving(false)
    fetchProfile()
  }

  async function leaveTeam(teamId: string) {
    const { data: { user: authUser } } = await supabase.auth.getUser()
    if (!authUser) return

    // Check if user is the only admin
    const { data: admins } = await supabase
      .from('team_members')
      .select('id')
      .eq('team_id', teamId)
      .eq('role', 'admin')

    const { data: currentMembership } = await supabase
      .from('team_members')
      .select('role')
      .eq('team_id', teamId)
      .eq('user_id', authUser.id)
      .single()

    if (admins?.length === 1 && currentMembership?.role === 'admin') {
      toast.error("You're the only admin. Promote someone else first or delete the team.")
      return
    }

    const { error } = await supabase
      .from('team_members')
      .delete()
      .eq('team_id', teamId)
      .eq('user_id', authUser.id)

    if (error) {
      toast.error('Failed to leave team')
      return
    }

    // Clear current team if leaving that team
    if (currentTeamId === teamId) {
      localStorage.removeItem('currentTeamId')
    }

    toast.success('Left team')
    fetchProfile()
  }

  const totalPoints = teamStats.reduce((sum, ts) => sum + ts.points, 0)

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-600">Loading profile...</div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">👤 Profile</h1>

      {/* Profile Card */}
      <div className="card mb-8">
        <div className="flex items-center gap-6 mb-6">
          <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center text-4xl">
            {user?.username?.charAt(0).toUpperCase() || '?'}
          </div>
          <div className="flex-1">
            {editing ? (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="input-field flex-1"
                  autoFocus
                />
                <button
                  onClick={updateProfile}
                  disabled={saving}
                  className="btn-primary"
                >
                  {saving ? '...' : 'Save'}
                </button>
                <button
                  onClick={() => {
                    setEditing(false)
                    setUsername(user?.username || '')
                  }}
                  className="btn-secondary"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <>
                <h2 className="text-2xl font-bold">{user?.username}</h2>
                <p className="text-gray-500">{user?.email}</p>
                <button
                  onClick={() => setEditing(true)}
                  className="text-primary text-sm mt-1 hover:underline"
                >
                  Edit username
                </button>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
          <div>
            <p className="text-gray-500 text-sm">Total Points</p>
            <p className="text-3xl font-bold text-primary">{totalPoints}</p>
          </div>
          <div>
            <p className="text-gray-500 text-sm">Teams</p>
            <p className="text-3xl font-bold">{teamStats.length}</p>
          </div>
        </div>
      </div>

      {/* Team Stats */}
      <h2 className="text-xl font-bold mb-4">Your Teams</h2>
      {teamStats.length === 0 ? (
        <div className="card text-center py-8">
          <p className="text-gray-600 mb-4">You haven&apos;t joined any teams yet.</p>
          <a href="/dashboard" className="btn-primary">Create or Join a Team</a>
        </div>
      ) : (
        <div className="space-y-4">
          {teamStats.map((ts) => (
            <div
              key={ts.team.id}
              className={`card flex items-center justify-between ${
                currentTeamId === ts.team.id ? 'ring-2 ring-primary' : ''
              }`}
            >
              <div>
                <h3 className="font-semibold text-lg">
                  {ts.team.name}
                  {currentTeamId === ts.team.id && (
                    <span className="ml-2 text-xs bg-primary text-white px-2 py-0.5 rounded-full">
                      Current
                    </span>
                  )}
                </h3>
                <p className="text-gray-500 text-sm capitalize">{ts.role}</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="font-bold text-primary text-xl">{ts.points}</p>
                  <p className="text-xs text-gray-500">points</p>
                </div>
                <button
                  onClick={() => leaveTeam(ts.team.id)}
                  className="text-red-500 hover:text-red-700 text-sm"
                >
                  Leave
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
