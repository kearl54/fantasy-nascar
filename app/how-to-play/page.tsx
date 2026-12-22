import Link from 'next/link'

export default function HowToPlayPage() {
  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-sm border p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <h1 className="text-2xl font-bold text-gray-900">How to Play</h1>
          <Link href="/" className="text-sm text-blue-600 hover:underline">
            ← Home
          </Link>
        </div>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">Join or create a league</h2>
          <p className="text-gray-700 text-base leading-relaxed">
            Sign in, then create a league or join with an invite code. Choose a
            team name. Leagues can run the full Cup season (races 1–36) or start
            at a custom race number.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">Each race weekend</h2>
          <ol className="list-decimal list-inside space-y-2 text-gray-700 text-base leading-relaxed">
            <li>
              <span className="font-medium">Submit picks</span> — Rank drivers
              in the order you prefer them.
            </li>
            <li>
              <span className="font-medium">Assignments</span> — Each team gets
              one driver. Teams that submitted are filled first in pick order
              from their ranked lists. Teams that did not submit get the best
              remaining drivers by Cup standings.
            </li>
            <li>
              <span className="font-medium">Race</span> — Your driver scores
              official race points (finish, stages; Daytona Duels can add
              bonus points).
            </li>
            <li>
              <span className="font-medium">Next race</span> — After results,
              the league advances and a new pick order is set from how teams
              finished.
            </li>
          </ol>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">Standings &amp; live feed</h2>
          <p className="text-gray-700 text-base leading-relaxed">
            Standings rank teams by total points (plus wins, top 5s, top 10s).
            During the weekend, open Live Feed to follow the running order with
            your league’s team names on their drivers.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">Commissioner</h2>
          <p className="text-gray-700 text-base leading-relaxed">
            The commissioner can manage the invite, process picks, import or
            enter results, advance races, end the season, and start a new
            season after lock. Weekly scoring and advancing can also run
            automatically.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">Tips</h2>
          <ul className="list-disc list-inside space-y-1 text-gray-700 text-base">
            <li>Submit a full ranked list before the deadline.</li>
            <li>Higher on your list means higher priority in pick order.</li>
            <li>
              Skipping a submission still assigns a driver, but from what’s left
              in the standings.
            </li>
          </ul>
        </section>

        <div className="pt-2">
          <Link
            href="/"
            className="inline-block bg-orange-600 text-white px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-orange-700"
          >
            Back to app
          </Link>
        </div>
      </div>
    </div>
  )
}