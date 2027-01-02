import { createServerClient } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

async function wipe(admin: any, leagueId: string) {
  for (const table of ['assignments', 'submissions', 'pick_orders', 'standings_overrides']) {
    const { error } = await admin.from(table).delete().eq('league_id', leagueId)
    if (error && !/does not exist|schema cache|Could not find/i.test(error.message)) {
      throw new Error(`${table}: ${error.message}`)
    }
  }
}

export async function POST(req: Request) {
  try {
    const { leagueId } = await req.json()
    if (!leagueId) {
      return NextResponse.json({ error: 'Missing league' }, { status: 400 })
    }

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
    const { data: league, error: leagueError } = await admin
      .from('leagues')
      .select('id, commissioner_id, status, season_year, start_race')
      .eq('id', leagueId)
      .single()

    if (leagueError || !league) {
      return NextResponse.json({ error: 'League not found' }, { status: 404 })
    }
    if (league.commissioner_id !== auth.user.id) {
      return NextResponse.json({ error: 'Only the commissioner can do this' }, { status: 403 })
    }

    const repairing = league.status !== 'completed'
    const finishedYear = repairing
      ? (league.season_year || 2027) - 1
      : league.season_year || 2026

    const { data: history } = await admin
      .from('season_history')
      .select('id')
      .eq('league_id', leagueId)
      .eq('season_year', finishedYear)
      .limit(1)

    if (!history?.length) {
      return NextResponse.json(
        { error: `Archive the ${finishedYear} season before starting the next one.` },
        { status: 400 }
      )
    }

    if (repairing) {
      const { count } = await admin
        .from('assignments')
        .select('id', { count: 'exact', head: true })
        .eq('league_id', leagueId)
      const { count: orders } = await admin
        .from('pick_orders')
        .select('id', { count: 'exact', head: true })
        .eq('league_id', leagueId)
      if (!count && !orders) {
        return NextResponse.json({ error: 'Nothing left to clear.' }, { status: 400 })
      }
    }

    await wipe(admin, leagueId)

    const nextYear = repairing
      ? league.season_year
      : (league.season_year || 2026) + 1

    const { error: updateError } = await admin
      .from('leagues')
      .update({
        season_year: nextYear,
        current_race: league.start_race || 1,
        status: 'setup',
      })
      .eq('id', leagueId)

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 })
    }

    return NextResponse.json({
      message: repairing
        ? `${nextYear} Race ${league.start_race || 1} is clear. Set the pick order when you are ready.`
        : `${finishedYear} is kept in history. ${nextYear} has no pick order and no drivers.`,
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to start season' }, { status: 500 })
  }
}