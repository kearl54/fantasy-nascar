import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import {
  getLatestCompletedPointsRace,
  getResultsForPointsRace,
  getDaytonaDuelBonusPoints,
} from '@/lib/nascar-cdn'
import { archiveFinishedLeagues } from '@/lib/end-season'

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )
}

function normalizeName(name: string) {
  return name
    .toLowerCase()
    .replace(/\./g, '')
    .replace(/\s+jr$/i, ' jr')
    .replace(/\s+sr$/i, ' sr')
    .replace(/\s+/g, ' ')
    .trim()
}

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization')
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const supabase = getSupabase()
    const year = 2026

    const parsed = await getLatestCompletedPointsRace(year)
    if (!parsed || !parsed.pointsRaceNumber) {
      return NextResponse.json({
        success: true,
        message: 'No completed race found to import',
      })
    }

    const raceNumber = parsed.pointsRaceNumber

    const { data: leagues, error: leaguesError } = await supabase
      .from('leagues')
      .select('id, current_race, start_race, end_race, status, season_year')
      .in('status', ['setup', 'active', 'in_progress', 'open'])

    if (leaguesError) {
      return NextResponse.json({ error: leaguesError.message }, { status: 500 })
    }

    const results: any[] = []

    for (const league of leagues || []) {
      if (league.current_race && league.current_race < raceNumber) {
        results.push({
          leagueId: league.id,
          raceNumber,
          status: 'skipped_league_behind',
        })
        continue
      }

      const { data: existing } = await supabase
        .from('assignments')
        .select('id, points_earned')
        .eq('league_id', league.id)
        .eq('race_number', raceNumber)
        .gt('points_earned', 0)
        .limit(1)

      if (existing && existing.length > 0) {
        results.push({
          leagueId: league.id,
          raceNumber,
          status: 'already_scored',
        })
        continue
      }

      let duelBonusByCar = new Map<string, number>()
      if (raceNumber === 1) {
        try {
          const duelYear = (league as any).season_year || new Date().getFullYear()
          duelBonusByCar = await getDaytonaDuelBonusPoints(duelYear)
        } catch (e) {
          console.error('Daytona duel bonus fetch failed:', e)
        }
      }

      const byName = new Map(
        parsed.results.map((r) => [normalizeName(r.driverName), r])
      )

      const { data: assignments } = await supabase
        .from('assignments')
        .select('id, driver_id, user_id')
        .eq('league_id', league.id)
        .eq('race_number', raceNumber)

      if (!assignments || assignments.length === 0) {
        results.push({
          leagueId: league.id,
          raceNumber,
          status: 'no_assignments',
        })
        continue
      }

      const { data: drivers } = await supabase
        .from('drivers')
        .select('id, name, car_number')

      const driverNameById = new Map((drivers || []).map((d) => [d.id, d.name]))
      const driverCarById = new Map(
        (drivers || []).map((d) => [d.id, String(d.car_number ?? '').replace(/^0+/, '')])
      )
      const byCar = new Map(
        parsed.results.map((r) => [String(r.carNumber ?? '').replace(/^0+/, ''), r])
      )

      let updated = 0
      for (const a of assignments) {
        const driverName = driverNameById.get(a.driver_id)
        const carNumber = driverCarById.get(a.driver_id)
        let result = driverName ? byName.get(normalizeName(driverName)) : undefined
        if (!result && carNumber) result = byCar.get(carNumber)
        if (!result) continue

        const carKey = String(result.carNumber ?? '').replace(/^0+/, '').trim()
        const duelPts = raceNumber === 1 ? duelBonusByCar.get(carKey) || 0 : 0
        const totalPoints = (Number(result.points) || 0) + duelPts

        const { error } = await supabase
          .from('assignments')
          .update({
            finish_position: result.finish,
            points_earned: totalPoints,
            stage_points: result.stagePoints,
            stage1_points: result.stage1 ?? 0,
            stage2_points: result.stage2 ?? 0,
            stage3_points: result.stage3 ?? 0,
          })
          .eq('id', a.id)

        if (!error) updated++
      }

      results.push({
        leagueId: league.id,
        raceNumber,
        status: 'scored',
        updated,
        raceName: parsed.raceName,
      })
    }

    let archived: any[] = []
    try {
      archived = await archiveFinishedLeagues(supabase)
    } catch (e: any) {
      archived = [{ status: 'season_end_error', error: e.message || 'Failed to end season' }]
    }

    return NextResponse.json({
      success: true,
      raceNumber,
      raceName: parsed.raceName,
      results,
      archived,
    })
  } catch (err: any) {
    console.error('cron import-results error:', err)
    return NextResponse.json(
      { error: err.message || 'Failed' },
      { status: 500 }
    )
  }
}