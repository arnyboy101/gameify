# Gameify Web App

A web version of Gameify - a gamified task management application built with Next.js and Supabase.

## Features

- **Authentication**: Email/password and Google OAuth sign-in
- **Team Management**: Create teams, add/remove members, admin roles
- **Task System**: Create tasks with points, due dates, and descriptions
- **Leaderboard**: Real-time ranking with point tracking
- **Rewards**: Create and redeem rewards with points
- **Profile**: View stats across all teams

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Database**: Supabase (PostgreSQL)
- **Auth**: Supabase Auth
- **Styling**: Tailwind CSS
- **Deployment**: Vercel

## Deployment

### 1. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the contents of `supabase/schema.sql`
3. Go to **Settings > API** and copy your:
   - Project URL
   - Anon/Public key

### 2. Configure Google OAuth (Optional)

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create OAuth credentials
3. Add authorized redirect URI: `https://your-project.supabase.co/auth/v1/callback`
4. In Supabase Dashboard, go to **Authentication > Providers > Google**
5. Enable Google and add your Client ID and Secret

### 3. Deploy to Vercel

1. Push this repository to GitHub
2. Go to [vercel.com](https://vercel.com) and import the repository
3. Set the **Root Directory** to `web`
4. Add environment variables:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```
5. Deploy!

### Local Development

1. Clone the repository
2. Navigate to the web directory:
   ```bash
   cd web
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Copy environment file:
   ```bash
   cp .env.local.example .env.local
   ```
5. Add your Supabase credentials to `.env.local`
6. Run the development server:
   ```bash
   npm run dev
   ```
7. Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
web/
├── app/
│   ├── (auth)/           # Auth pages (login, register)
│   ├── (app)/            # Main app pages (requires auth)
│   │   ├── dashboard/    # Team selection
│   │   ├── tasks/        # Task management
│   │   ├── team/         # Team members
│   │   ├── leaderboard/  # Rankings
│   │   ├── rewards/      # Reward system
│   │   └── profile/      # User profile
│   ├── auth/callback/    # OAuth callback handler
│   ├── layout.tsx        # Root layout
│   └── page.tsx          # Landing page
├── components/           # Reusable components
├── lib/supabase/         # Supabase client setup
├── types/                # TypeScript types
└── supabase/
    └── schema.sql        # Database schema
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anonymous key |
