'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useTeam } from '../layout'
import toast from 'react-hot-toast'
import { TeamMemberWithUser } from '@/types/database'

export default function TeamPage() {
  const { currentTeamId } = useTeam()
  const [members, setMembers] = useState<TeamMemberWithUser[]>([])
  const [loading, setLoading] = useState(true)
  const [showAddModal, setShowAddModal] = useState(false)
  const [email, setEmail] = useState('')
  const [adding, setAdding] = useState(false)
  const [currentUserRole, setCurrentUserRole] = useState<string | null>(null)
  const supabase = createClient()

  useEffect(() => {
    if (currentTeamId) {
      fetchMembers()
    }
  }, [currentTeamId])

  async function fetchMembers() {
    if (!currentTeamId) return

    const { data: { user } } = await supabase.auth.getUser()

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
      const currentMember = data.find(m => m.user_id === user?.id)
      setCurrentUserRole(currentMember?.role || null)
    }
    setLoading(false)
  }

  async function addMember() {
    if (!email.trim()) {
      toast.error('Please enter an email')
      return
    }

    setAdding(true)

    // Find user by email
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('id')
      .eq('email', email.trim().toLowerCase())
      .single()

    if (userError || !userData) {
      toast.error('User not found. Make sure they have an account.')
      setAdding(false)
      return
    }

    // Check if already a member
    const { data: existingMember } = await supabase
      .from('team_members')
      .select('id')
      .eq('team_id', currentTeamId)
      .eq('user_id', userData.id)
      .single()

    if (existingMember) {
      toast.error('User is already a member of this team')
      setAdding(false)
      return
    }

    // Add as member
    const { error: addError } = await supabase
      .from('team_members')
      .insert({
        team_id: currentTeamId!,
        user_id: userData.id,
        role: 'player',
        points: 0,
      })

    if (addError) {
      toast.error('Failed to add member')
      setAdding(false)
      return
    }

    toast.success('Member added!')
    setEmail('')
    setShowAddModal(false)
    setAdding(false)
    fetchMembers()
  }

  async function removeMember(memberId: string, userId: string) {
    const { data: { user } } = await supabase.auth.getUser()
    if (userId === user?.id) {
      toast.error("You can't remove yourself")
      return
    }

    const { error } = await supabase
      .from('team_members')
      .delete()
      .eq('id', memberId)

    if (error) {
      toast.error('Failed to remove member')
      return
    }

    toast.success('Member removed')
    fetchMembers()
  }

  if (!currentTeamId) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600">Please select a team first</p>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-600">Loading team members...</div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Team Members</h1>
        {currentUserRole === 'admin' && (
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-primary"
          >
            + Add Member
          </button>
        )}
      </div>

      <div className="space-y-4">
        {members.map((member) => (
          <div key={member.id} className="card flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center text-xl">
                {member.users.username?.charAt(0).toUpperCase() || '?'}
              </div>
              <div>
                <h3 className="font-semibold">{member.users.username}</h3>
                <p className="text-sm text-gray-500">{member.users.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="font-bold text-primary">{member.points} pts</p>
                <p className="text-xs text-gray-500 capitalize">{member.role}</p>
              </div>
              {currentUserRole === 'admin' && member.role !== 'admin' && (
                <button
                  onClick={() => removeMember(member.id, member.user_id)}
                  className="text-red-500 hover:text-red-700 p-2"
                  title="Remove member"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add Member Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="card w-full max-w-md">
            <h2 className="text-2xl font-bold mb-6">Add Team Member</h2>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email address"
              className="input-field mb-4"
              autoFocus
            />
            <div className="flex gap-3">
              <button
                onClick={() => setShowAddModal(false)}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                onClick={addMember}
                disabled={adding}
                className="btn-primary flex-1"
              >
                {adding ? 'Adding...' : 'Add Member'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
