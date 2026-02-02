'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useTeam } from '../layout'
import toast from 'react-hot-toast'
import { Chore } from '@/types/database'
import { format } from 'date-fns'

const POINT_OPTIONS = [100, 200, 300, 400, 500, 600]

export default function TasksPage() {
  const { currentTeamId } = useTeam()
  const [chores, setChores] = useState<Chore[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [selectedChore, setSelectedChore] = useState<Chore | null>(null)
  const [creating, setCreating] = useState(false)
  const [completing, setCompleting] = useState(false)

  // Form state
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [points, setPoints] = useState(100)
  const [dueDate, setDueDate] = useState('')

  const supabase = createClient()

  useEffect(() => {
    if (currentTeamId) {
      fetchChores()
    }
  }, [currentTeamId])

  async function fetchChores() {
    if (!currentTeamId) return

    const { data, error } = await supabase
      .from('chores')
      .select('*')
      .eq('team_id', currentTeamId)
      .is('completed_by', null)
      .order('due_date', { ascending: true })

    if (data) {
      setChores(data)
    }
    setLoading(false)
  }

  async function createChore() {
    if (!title.trim()) {
      toast.error('Please enter a task title')
      return
    }
    if (!dueDate) {
      toast.error('Please select a due date')
      return
    }

    setCreating(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { error } = await supabase
      .from('chores')
      .insert({
        title: title.trim(),
        description: description.trim() || null,
        points,
        due_date: dueDate,
        team_id: currentTeamId!,
        created_by: user.id,
      })

    if (error) {
      toast.error('Failed to create task')
      setCreating(false)
      return
    }

    toast.success('Task created!')
    resetForm()
    setShowCreateModal(false)
    setCreating(false)
    fetchChores()
  }

  async function completeChore(chore: Chore) {
    setCompleting(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    // Mark chore as completed
    const { error: choreError } = await supabase
      .from('chores')
      .update({
        completed_by: user.id,
        completed_at: new Date().toISOString(),
      })
      .eq('id', chore.id)

    if (choreError) {
      toast.error('Failed to complete task')
      setCompleting(false)
      return
    }

    // Update user points
    const { data: memberData } = await supabase
      .from('team_members')
      .select('points')
      .eq('team_id', currentTeamId!)
      .eq('user_id', user.id)
      .single()

    if (memberData) {
      await supabase
        .from('team_members')
        .update({ points: memberData.points + chore.points })
        .eq('team_id', currentTeamId!)
        .eq('user_id', user.id)
    }

    toast.success(`Task completed! +${chore.points} points`)
    setShowDetailModal(false)
    setSelectedChore(null)
    setCompleting(false)
    fetchChores()
  }

  async function deleteChore(choreId: string) {
    const { error } = await supabase
      .from('chores')
      .delete()
      .eq('id', choreId)

    if (error) {
      toast.error('Failed to delete task')
      return
    }

    toast.success('Task deleted')
    setShowDetailModal(false)
    setSelectedChore(null)
    fetchChores()
  }

  function resetForm() {
    setTitle('')
    setDescription('')
    setPoints(100)
    setDueDate('')
  }

  function openDetail(chore: Chore) {
    setSelectedChore(chore)
    setShowDetailModal(true)
  }

  // Get tomorrow's date as minimum for due date
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const minDate = tomorrow.toISOString().split('T')[0]

  if (!currentTeamId) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-600 mb-4">Please select or create a team first</p>
        <a href="/dashboard" className="btn-primary">Go to Dashboard</a>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-600">Loading tasks...</div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Tasks</h1>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-primary"
        >
          + New Task
        </button>
      </div>

      {chores.length === 0 ? (
        <div className="card text-center py-12">
          <div className="text-6xl mb-4">✅</div>
          <h2 className="text-xl font-semibold mb-2">No tasks yet</h2>
          <p className="text-gray-600 mb-6">
            Create a task for your team to complete and earn points!
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary"
          >
            Create First Task
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {chores.map((chore) => (
            <button
              key={chore.id}
              onClick={() => openDetail(chore)}
              className="card w-full text-left hover:shadow-xl transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold text-lg">{chore.title}</h3>
                  {chore.description && (
                    <p className="text-gray-600 text-sm mt-1">{chore.description}</p>
                  )}
                  <p className="text-gray-500 text-sm mt-2">
                    Due: {format(new Date(chore.due_date), 'MMM d, yyyy')}
                  </p>
                </div>
                <div className="text-right">
                  <span className="bg-primary text-white px-3 py-1 rounded-full font-bold">
                    {chore.points} pts
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Create Task Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="card w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-6">New Task</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Task title"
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
                  placeholder="Task description"
                  className="input-field min-h-[100px]"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Points
                </label>
                <div className="flex flex-wrap gap-2">
                  {POINT_OPTIONS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPoints(p)}
                      className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                        points === p
                          ? 'bg-primary text-white'
                          : 'bg-gray-100 hover:bg-gray-200'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Due Date
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  min={minDate}
                  className="input-field"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => {
                  setShowCreateModal(false)
                  resetForm()
                }}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                onClick={createChore}
                disabled={creating}
                className="btn-primary flex-1"
              >
                {creating ? 'Creating...' : 'Create Task'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Task Detail Modal */}
      {showDetailModal && selectedChore && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="card w-full max-w-md">
            <h2 className="text-2xl font-bold mb-2">{selectedChore.title}</h2>
            {selectedChore.description && (
              <p className="text-gray-600 mb-4">{selectedChore.description}</p>
            )}

            <div className="flex items-center justify-between py-4 border-y border-gray-200 mb-4">
              <div>
                <p className="text-sm text-gray-500">Points</p>
                <p className="font-bold text-primary text-xl">{selectedChore.points}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">Due Date</p>
                <p className="font-semibold">
                  {format(new Date(selectedChore.due_date), 'MMM d, yyyy')}
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => deleteChore(selectedChore.id)}
                className="px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
              >
                Delete
              </button>
              <button
                onClick={() => setShowDetailModal(false)}
                className="btn-secondary flex-1"
              >
                Close
              </button>
              <button
                onClick={() => completeChore(selectedChore)}
                disabled={completing}
                className="btn-primary flex-1"
              >
                {completing ? 'Completing...' : 'Complete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
