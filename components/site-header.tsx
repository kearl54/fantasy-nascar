'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export function SiteHeader() {
  const [signedIn, setSignedIn] = useState(false)

  useEffect(() => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data }) => {
      setSignedIn(!!data.user)
    })
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(!!session?.user)
    })
    return () => {
      data.subscription.unsubscribe()
    }
  }, [])

  async function logOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    window.location.href = '/'
  }

  return (
    <header className="w-full bg-white dark:bg-gray-950">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
        <Link href="/" className="inline-flex items-center">
          <Image
            src="/racerpicks-logo.png"
            alt="RacerPicks"
            width={220}
            height={60}
            className="h-10 w-auto sm:h-12"
            priority
          />
        </Link>
        <div className="flex items-center gap-3 sm:gap-4">
          <Link href="/how-to-play" className="text-sm font-medium text-black dark:text-gray-100">
            How to Play
          </Link>
          {signedIn ? (
            <button
              type="button"
              onClick={logOut}
              className="inline-flex min-h-10 items-center rounded-full bg-black px-4 text-sm font-semibold text-white dark:bg-white dark:text-black"
            >
              Log out
            </button>
          ) : (
            <Link
              href="/auth/login"
              className="inline-flex min-h-10 items-center rounded-full bg-black px-4 text-sm font-semibold text-white dark:bg-white dark:text-black"
            >
              Log in
            </Link>
          )}
        </div>
      </div>
      <div
        aria-hidden="true"
        className="h-1.5 bg-[repeating-linear-gradient(90deg,#111_0_0.55rem,#e4570e_0.55rem_1.1rem)]"
      />
    </header>
  )
}