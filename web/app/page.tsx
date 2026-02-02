import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function Home() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    redirect('/dashboard')
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="text-center max-w-2xl">
        <h1 className="text-5xl font-bold text-gray-800 mb-4">
          🎮 Gameify
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Turn your chores into a competitive game! Earn points, climb the leaderboard, and redeem rewards.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/login" className="btn-primary text-center">
            Sign In
          </Link>
          <Link href="/register" className="btn-secondary text-center">
            Create Account
          </Link>
        </div>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="card">
            <div className="text-4xl mb-4">✅</div>
            <h3 className="text-lg font-semibold mb-2">Complete Tasks</h3>
            <p className="text-gray-600">Finish chores and tasks to earn points for your team.</p>
          </div>

          <div className="card">
            <div className="text-4xl mb-4">🏆</div>
            <h3 className="text-lg font-semibold mb-2">Compete</h3>
            <p className="text-gray-600">Climb the leaderboard and become the top contributor.</p>
          </div>

          <div className="card">
            <div className="text-4xl mb-4">🎁</div>
            <h3 className="text-lg font-semibold mb-2">Earn Rewards</h3>
            <p className="text-gray-600">Redeem your points for exciting rewards.</p>
          </div>
        </div>
      </div>
    </main>
  )
}
