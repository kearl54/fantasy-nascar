const getChaseSeed = (rank: number) => {
  if (rank === 1) return 2100
  if (rank === 2) return 2075
  return 2065 - (rank - 3) * 5
}

export async function endAndArchiveSeason(supabase: any, league: any) {
  const endRace = league.end_race || 36
  const currentRace = league.current_race || league.start_race || 1
  if (league.status === 'completed') return { status: 'already_complete' as const }
  if (currentRace < endRace) return { status: 'not_finished' as const }

  const { data: finalRows } = await supabase
    .from('assignments')
    .select('id')
    .eq('league_id', league.id)
    .eq('race_number', endRace)
    .not('points_earned', 'is', null)
    .limit(1)

  if (!finalRows?.length) return { status: 'final_race_not_scored' as const }

  const seasonYear = league.season_year || new Date().getFullYear()
  const { data: existing } = await supabase
    .from('season_history')
    .select('id')
    .eq('league_id', league.id)
    .eq('season_year', seasonYear)
    .limit(1)

  if (!existing?.length) {
    const { data: members, error: membersError } = await supabase
      .from('league_members')
      .select('user_id, team_name')
      .eq('league_id', league.id)
    if (membersError) throw new Error(membersError.message)

    const { data: allAssign, error: assignError } = await supabase
      .from('assignments')
      .select('user_id, points_earned, finish_position, race_number')
      .eq('league_id', league.id)
    if (assignError) throw new Error(assignError.message)

    const regularSeasonEnd = league.regular_season_end || 26
    const isChase = league.scoring_format === 'chase'
    const chaseFieldSize = league.chase_teams || 16

    const base = (members || []).map((member: any) => {
      const rows = (allAssign || []).filter((a: any) => a.user_id === member.user_id)
      const regularPoints = rows
        .filter((a: any) => (a.race_number || 0) <= regularSeasonEnd)
        .reduce((sum: number, a: any) => sum + (a.points_earned || 0), 0)
      const chaseRacePoints = rows
        .filter((a: any) => (a.race_number || 0) > regularSeasonEnd)
        .reduce((sum: number, a: any) => sum + (a.points_earned || 0), 0)
      return {
        user_id: member.user_id,
        team_name: member.team_name,
        wins: rows.filter((a: any) => a.finish_position === 1).length,
        top5s: rows.filter((a: any) => a.finish_position && a.finish_position <= 5).length,
        top10s: rows.filter((a: any) => a.finish_position && a.finish_position <= 10).length,
        regularPoints,
        chaseRacePoints,
        totalPoints: regularPoints + chaseRacePoints,
      }
    })

    let ordered = [...base].sort((a, b) => b.totalPoints - a.totalPoints)
    if (isChase && endRace > regularSeasonEnd) {
      const byRegular = [...base].sort((a, b) => b.regularPoints - a.regularPoints)
      ordered = byRegular
        .map((team, index) => {
          const inChase = index + 1 <= chaseFieldSize
          const seed = inChase ? getChaseSeed(index + 1) : 0
          return {
            ...team,
            inChase,
            points: inChase ? seed + team.chaseRacePoints : team.regularPoints,
          }
        })
        .sort((a, b) => b.points - a.points)
    }

    const standings = ordered.map((row, index) => ({
      place: index + 1,
      user_id: row.user_id,
      team_name: row.team_name,
      points: row.points ?? row.totalPoints,
      wins: row.wins,
      top5s: row.top5s,
      top10s: row.top10s,
      inChase: row.inChase ?? false,
    }))

    const { error: historyError } = await supabase.from('season_history').insert({
      league_id: league.id,
      season_year: seasonYear,
      end_race: endRace,
      standings,
    })
    if (historyError) throw new Error(historyError.message)
  }

  const { error: lockError } = await supabase
    .from('leagues')
    .update({ status: 'completed' })
    .eq('id', league.id)
  if (lockError) throw new Error(lockError.message)

  return { status: 'season_ended' as const }
}

export async function archiveFinishedLeagues(supabase: any) {
  const { data: leagues, error } = await supabase
    .from('leagues')
    .select('id, current_race, start_race, end_race, status, season_year, scoring_format, chase_teams, regular_season_end')
    .in('status', ['setup', 'active', 'in_progress', 'open'])

  if (error) throw new Error(error.message)

  const results = []
  for (const league of leagues || []) {
    try {
      const result = await endAndArchiveSeason(supabase, league)
      if (result.status === 'season_ended') {
        results.push({ leagueId: league.id, status: 'season_ended' })
      }
    } catch (err: any) {
      results.push({ leagueId: league.id, status: 'season_end_error', error: err.message })
    }
  }
  return results
}