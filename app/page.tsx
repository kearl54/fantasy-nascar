'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function HomePage() {
  const supabase = createClient()
  const router = useRouter()

  const [user, setUser] = useState<any>(null)
  const [leagues, setLeagues] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      setUser(user)

      if (user) {
        // Get leagues the user is a member of
        const { data: memberData } = await supabase
          .from('league_members')
          .select('league_id, team_name, leagues(*)')
          .eq('user_id', user.id)

        if (memberData) {
          setLeagues(memberData.map((m: any) => ({
            ...m.leagues,
            team_name: m.team_name
          })))
        }
      }

      setLoading(false)
    }

    load()
  }, [])

  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading...</p>
      </div>
    )
  }

    // Not logged in
  if (!user) {
    return (
      <main className="bg-[#f6f5f3] text-[#111] dark:bg-gray-950 dark:text-gray-100">
        <section className="mx-auto max-w-3xl px-4 pb-14 pt-10 sm:pt-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#e4570e]">
            Fantasy Cup
          </p>
          <h1 className="mt-3 max-w-xl text-4xl font-extrabold leading-none tracking-tight sm:text-5xl">
            Finally! Fantasy NASCAR as fun as fantasy football.
          </h1>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-neutral-600 dark:text-gray-400">
            Invite family, friends, and co-workers. Compete weekly. Follow the Cup Series — with a live running order tied to your league’s teams.
          </p>

          <div className="mt-8 rounded-2xl border border-[#e6e4df] bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:p-8">
            <h2 className="text-2xl font-bold">Fantasy NASCAR</h2>
            <p className="mt-1 text-sm leading-relaxed text-neutral-600 dark:text-gray-400">
              Pick drivers. Compete weekly. Battle for the championship. Follow the Cup Series.
            </p>
            <div className="mt-5 grid gap-3">
              <Link
                href="/auth/login"
                className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#e4570e] text-sm font-semibold text-white hover:bg-[#b84309]"
              >
                Log In
              </Link>
              <Link
                href="/auth/sign-up"
                className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#e6e6e6] text-sm font-semibold text-[#111] hover:bg-[#d4d4d4] dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-gray-700"
              >
                Sign Up
              </Link>
            </div>
            <p className="mt-4 text-center text-sm">
              <Link href="/how-to-play" className="font-semibold text-[#e4570e] hover:underline">
                How to Play Fantasy NASCAR
              </Link>
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-4 pb-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#e4570e]">
            A race weekend
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Same rhythm every week
          </h2>
          <ol className="mt-6 grid gap-4 md:grid-cols-3">
            <li className="rounded-2xl bg-[#f1f0ec] p-5 dark:bg-gray-900">
              <p className="font-bold text-[#e4570e]">01</p>
              <h3 className="mt-4 text-lg font-bold">Submit a ranked list</h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-gray-400">
                Before the deadline, rank the drivers you want. Higher on your list means higher priority when it is your turn. This is done for every race.
              </p>
            </li>
            <li className="rounded-2xl bg-[#f1f0ec] p-5 dark:bg-gray-900">
              <p className="font-bold text-[#e4570e]">02</p>
              <h3 className="mt-4 text-lg font-bold">One driver is assigned</h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-gray-400">
                Teams that submitted are filled first, in pick order. Teams that neglected to submit still get a driver from the Cup standings.
              </p>
            </li>
            <li className="rounded-2xl bg-[#f1f0ec] p-5 dark:bg-gray-900">
              <p className="font-bold text-[#e4570e]">03</p>
              <h3 className="mt-4 text-lg font-bold">Points follow the race</h3>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-gray-400">
                Finish and stage results score your team. Daytona Duels add bonus points. Next week’s pick order comes from how you finished.
              </p>
            </li>
          </ol>
        </section>

        <section className="bg-[#f1f0ec] dark:bg-gray-900">
          <div className="mx-auto grid max-w-5xl gap-4 px-4 py-10 md:grid-cols-2">
            <article className="rounded-2xl bg-[#111] p-6 text-white sm:p-8">
              <h2 className="text-2xl font-extrabold tracking-tight">Live feed, not a spreadsheet</h2>
              <p className="mt-2 text-sm leading-relaxed text-white/80">
                Practice, qualifying, and the race show a full running order. Your league’s team name sits next to the driver they were assigned.
              </p>
            </article>
            <article className="rounded-2xl border border-[#e6e4df] bg-white p-6 dark:border-gray-800 dark:bg-gray-950 sm:p-8">
              <h2 className="text-2xl font-extrabold tracking-tight">Standings that stay honest</h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-gray-400">
                Points, wins, top 5s, top 10s, and how far you sit behind the leader. The season runs automatically — commissioner section can be used to fix errors.
              </p>
            </article>
          </div>
        </section>

        <footer className="border-t border-[#e6e4df] bg-white dark:border-gray-800 dark:bg-gray-950">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 text-xs font-semibold tracking-widest">
            <span>RACERPICKS</span>
            <Link href="/how-to-play" className="tracking-normal">
              How to Play
            </Link>
          </div>
        </footer>
      </main>
    )
  }

    // Logged in
  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <h1 className="text-3xl font-bold mb-2">Fantasy NASCAR</h1>
        <div className="mb-4">
          <Link
            href="/how-to-play"
            className="text-sm text-blue-600 hover:underline"
          >
            How to Play
          </Link>
        </div>

        {/* Team name(s) */}
        {leagues.length > 0 && (
          <p className="text-gray-600 mb-8">
            {leagues.length === 1
              ? `Team: ${leagues[0].team_name}`
              : `Teams: ${leagues.map((l) => l.team_name).join(' · ')}`}
          </p>
        )}

        {/* Action buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
          <Link
            href="/create-league"
            className="bg-blue-600 text-white text-center py-4 rounded-xl font-medium hover:bg-blue-700"
          >
            + Create League
          </Link>
          <Link
            href="/join-league"
            className="bg-green-600 text-white text-center py-4 rounded-xl font-medium hover:bg-green-700"
          >
            Join League
          </Link>
        </div>

        {/* My Leagues */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold mb-4">My Leagues</h2>
          {leagues.length === 0 ? (
            <p className="text-gray-500">You haven’t joined any leagues yet.</p>
          ) : (
            <div className="space-y-3">
              {leagues.map((league) => (
                <Link
                  key={league.id}
                  href={`/league/${league.id}`}
                  className="block border rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                >
                  <div className="font-medium text-lg">{league.name}</div>
                  <div className="text-sm text-gray-500 mt-1">
                    Your team: {league.team_name} · Races {league.start_race}–{league.end_race}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}