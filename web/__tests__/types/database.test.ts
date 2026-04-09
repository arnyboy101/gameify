import { describe, it, expect } from 'vitest'
import type { User, Team, TeamMember, Chore, Reward, RewardRedemption, ChoreWithCreator, TeamMemberWithUser } from '@/types/database'

describe('Database types', () => {
  it('User type has expected shape', () => {
    const user: User = {
      id: '123',
      email: 'test@test.com',
      username: 'testuser',
      date_of_birth: null,
      gender: null,
      avatar_url: null,
      created_at: '2026-01-01',
      updated_at: '2026-01-01',
    }
    expect(user.id).toBe('123')
    expect(user.email).toBe('test@test.com')
  })

  it('Chore type has expected shape', () => {
    const chore: Chore = {
      id: '1',
      title: 'Test chore',
      description: null,
      points: 100,
      due_date: '2026-04-10',
      team_id: 'team1',
      created_by: 'user1',
      completed_by: null,
      completed_at: null,
      created_at: '2026-01-01',
    }
    expect(chore.points).toBe(100)
    expect(chore.title).toBe('Test chore')
  })

  it('TeamMember role is constrained to admin or player', () => {
    const member: TeamMember = {
      id: '1',
      team_id: 'team1',
      user_id: 'user1',
      role: 'admin',
      points: 0,
      created_at: '2026-01-01',
    }
    expect(['admin', 'player']).toContain(member.role)
  })

  it('Reward type has expected shape', () => {
    const reward: Reward = {
      id: '1',
      name: 'Coffee',
      description: 'Free coffee',
      points_cost: 50,
      team_id: 'team1',
      created_at: '2026-01-01',
    }
    expect(reward.points_cost).toBe(50)
  })

  it('composite types extend base types', () => {
    const member: TeamMemberWithUser = {
      id: '1',
      team_id: 'team1',
      user_id: 'user1',
      role: 'player',
      points: 100,
      created_at: '2026-01-01',
      users: {
        id: 'user1',
        email: 'test@test.com',
        username: 'testuser',
        date_of_birth: null,
        gender: null,
        avatar_url: null,
        created_at: '2026-01-01',
        updated_at: '2026-01-01',
      },
    }
    expect(member.users.username).toBe('testuser')
    expect(member.points).toBe(100)
  })
})
