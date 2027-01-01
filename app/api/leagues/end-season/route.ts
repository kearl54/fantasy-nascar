import { createServerClient } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import { endAndArchiveSeason } from '@/lib/end-season'

export async function POST(req: Request) {
  const { leagueId } = await req.json()
  const cookieStore = await cookies()
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const anon =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!

  const supabase = createServerClient(url, anon, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll() {},
    },
  })

  const { data: auth } = await supabase.auth.getUser()
  if (!auth.user) {
    return NextResponse.json({ error: 'Not logged in' }, { status: 401 })
  }

  const admin = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY!)
  const { data: league } = await admin
    .from('leagues')
    .select('id, commissioner_id, current_race, start_race, end_race, status, season_year, scoring_format, chase_teams, regular_season_end')
    .eq('id', leagueId)
    .single()

  if (!league) return NextResponse.json({ error: 'League not found' }, { status: 404 })
  if (league.commissioner_id !== auth.user.id) {
    return NextResponse.json({ error: 'Only the commissioner can do this' }, { status: 403 })
  }

  try {
    const result = await endAndArchiveSeason(admin, league)
    if (result.status === 'final_race_not_scored') {
      return NextResponse.json(
        { error: 'The final race does not have points yet.' },
        { status: 400 }
      )
    }
    if (result.status === 'not_finished') {
      return NextResponse.json(
        { error: 'This league has not reached its final race.' },
        { status: 400 }
      )
    }
    return NextResponse.json({ message: 'Season archived and locked.' })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}