export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          username: string
          date_of_birth: string | null
          gender: string | null
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          username: string
          date_of_birth?: string | null
          gender?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          username?: string
          date_of_birth?: string | null
          gender?: string | null
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      teams: {
        Row: {
          id: string
          name: string
          created_by: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          created_by: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          created_by?: string
          created_at?: string
          updated_at?: string
        }
      }
      team_members: {
        Row: {
          id: string
          team_id: string
          user_id: string
          role: 'admin' | 'player'
          points: number
          created_at: string
        }
        Insert: {
          id?: string
          team_id: string
          user_id: string
          role?: 'admin' | 'player'
          points?: number
          created_at?: string
        }
        Update: {
          id?: string
          team_id?: string
          user_id?: string
          role?: 'admin' | 'player'
          points?: number
          created_at?: string
        }
      }
      chores: {
        Row: {
          id: string
          title: string
          description: string | null
          points: number
          due_date: string
          team_id: string
          created_by: string
          completed_by: string | null
          completed_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          title: string
          description?: string | null
          points: number
          due_date: string
          team_id: string
          created_by: string
          completed_by?: string | null
          completed_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string | null
          points?: number
          due_date?: string
          team_id?: string
          created_by?: string
          completed_by?: string | null
          completed_at?: string | null
          created_at?: string
        }
      }
      rewards: {
        Row: {
          id: string
          name: string
          description: string | null
          points_cost: number
          team_id: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          points_cost: number
          team_id: string
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          points_cost?: number
          team_id?: string
          created_at?: string
        }
      }
      reward_redemptions: {
        Row: {
          id: string
          reward_id: string
          user_id: string
          team_id: string
          points_spent: number
          redeemed_at: string
        }
        Insert: {
          id?: string
          reward_id: string
          user_id: string
          team_id: string
          points_spent: number
          redeemed_at?: string
        }
        Update: {
          id?: string
          reward_id?: string
          user_id?: string
          team_id?: string
          points_spent?: number
          redeemed_at?: string
        }
      }
    }
  }
}

export type User = Database['public']['Tables']['users']['Row']
export type Team = Database['public']['Tables']['teams']['Row']
export type TeamMember = Database['public']['Tables']['team_members']['Row']
export type Chore = Database['public']['Tables']['chores']['Row']
export type Reward = Database['public']['Tables']['rewards']['Row']
export type RewardRedemption = Database['public']['Tables']['reward_redemptions']['Row']

export type TeamMemberWithUser = TeamMember & {
  users: User
}

export type ChoreWithCreator = Chore & {
  users: User
}
