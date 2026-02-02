'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useTeam } from '../layout'
import toast from 'react-hot-toast'
import { Reward } from '@/types/database'

export default function RewardsPage() {
  const { currentTeamId } = useTeam()
  const [rewards, setRewards] = useState<Reward[]>([])
  const [userPoints, setUserPoints] = useState(0)
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [creating, setCreating] = useState(false)
  const [redeeming, setRedeeming] = useState<string | null>(null)
  const [currentUserRole, setCurrentUserRole] = useState<string | null>(null)

  // Form state
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [pointsCost, setPointsCost] = useState(100)

  const supabase = createClient()

  useEffect(() => {
    if (currentTeamId) {
      fetchData()
    }
  }, [currentTeamId])

  async function fetchData() {
    if (!currentTeamId) return

    const { data: { user } } = await supabase.auth.getUser()

    // Fetch rewards
    const { data: rewardsData } = await supabase
      .from('rewards')
      .select('*')
      .eq('team_id', currentTeamId)
      .order('points_cost', { ascending: true })

    if (rewardsData) {
      setRewards(rewardsData)
    }

    // Fetch user's points for this team
    if (user) {
      const { data: memberData } = await supabase
        .from('team_members')
        .select('points, role')
        .eq('team_id', currentTeamId)
        .eq('user_id', user.id)
        .single()

      if (memberData) {
        setUserPoints(memberData.points)
        setCurrentUserRole(memberData.role)
      }
    }

    setLoading(false)
  }

  async function createReward() {
    if (!name.trim()) {
      toast.error('Please enter a reward name')
      return
    }

    setCreating(true)

    const { error } = await supabase
      .from('rewards')
      .insert({
        name: name.trim(),
        description: description.trim() || null,
        points_cost: pointsCost,
        team_id: currentTeamId!,
      })

    if (error) {
      toast.error('Failed to create reward')
      setCreating(false)
      return
    }

    toast.success('Reward created!')
    setName('')
    setDescription('')
    setPointsCost(100)
    setShowCreateModal(false)
    setCreating(false)
    fetchData()
  }

  async function redeemReward(reward: Reward) {
    if (userPoints < reward.points_cost) {
      toast.error('Not enough points!')
      return
    }

    setRedeeming(reward.id)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // Deduct points
    const { error: pointsError } = await supabase
      .from('team_members')
      .update({ points: userPoints - reward.points_cost })
      .eq('team_id', currentTeamId!)
      .eq('user_id', user.id)

    if (pointsError) {
      toast.error('Failed to redeem reward')
      setRedeeming(null)
      return
    }

    // Record redemption
    await supabase
      .from('reward_redemptions')
      .insert({
        reward_id: reward.id,
        user_id: user.id,
        team_id: currentTeamId!,
        points_spent: reward.points_cost,
      })

    toast.success(`Redeemed: ${reward.name}!`)
    setRedeeming(null)
    fetchData()
  }

  async function deleteReward(rewardId: string) {
    const { error } = await supabase
      .from('rewards')
      .delete()
      .eq('id', rewardId)

    if (error) {
      toast.error('Failed to delete reward')
      return
    }

    toast.success('Reward deleted')
    fetchData()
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
        <div className="text-gray-600">Loading rewards...</div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-3xl font-bold">🎁 Rewards</h1>
        {currentUserRole === 'admin' && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary"
          >
            + Add Reward
          </button>
        )}
      </div>

      <div className="card mb-8">
        <p className="text-gray-600">Your Points</p>
        <p className="text-4xl font-bold text-primary">{userPoints}</p>
      </div>

      {rewards.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-6xl mb-4">🎁</div>
          <h2 className="text-xl font-semibold mb-2">No rewards yet</h2>
          <p className="text-gray-600 mb-6">
            {currentUserRole === 'admin'
              ? 'Add rewards for your team to redeem!'
              : 'Ask your team admin to add rewards.'}
          </p>
          {currentUserRole === 'admin' && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn-primary"
            >
              Add First Reward
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {rewards.map((reward) => {
            const canAfford = userPoints >= reward.points_cost
            return (
              <div key={reward.id} className="card">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-semibold text-lg">{reward.name}</h3>
                  {currentUserRole === 'admin' && (
                    <button
                      onClick={() => deleteReward(reward.id)}
                      className="text-red-500 hover:text-red-700 text-sm"
                    >
                      Delete
                    </button>
                  )}
                </div>
                {reward.description && (
                  <p className="text-gray-600 text-sm mb-4">{reward.description}</p>
                )}
                <div className="flex items-center justify-between mt-4">
                  <span className="font-bold text-primary text-xl">
                    {reward.points_cost} pts
                  </span>
                  <button
                    onClick={() => redeemReward(reward)}
                    disabled={!canAfford || redeeming === reward.id}
                    className={`px-4 py-2 rounded-xl font-medium transition-colors ${
                      canAfford
                        ? 'bg-primary text-white hover:bg-pink-600'
                        : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    {redeeming === reward.id ? 'Redeeming...' : 'Redeem'}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Create Reward Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="card w-full max-w-md">
            <h2 className="text-2xl font-bold mb-6">Add Reward</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Reward Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Pizza Night"
                  className="input-field"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Description (optional)
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the reward"
                  className="input-field min-h-[80px]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Points Cost
                </label>
                <input
                  type="number"
                  value={pointsCost}
                  onChange={(e) => setPointsCost(parseInt(e.target.value) || 0)}
                  min={1}
                  className="input-field"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowCreateModal(false)}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                onClick={createReward}
                disabled={creating}
                className="btn-primary flex-1"
              >
                {creating ? 'Creating...' : 'Add Reward'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
