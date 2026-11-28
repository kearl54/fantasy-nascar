'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

type Driver = {
  id: number
  name: string
  car_number: string | number | null
  standings_rank: number | null
  is_active: boolean | null
}

export default function AdminDriversPage() {
  const supabase = createClient()
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [allowed, setAllowed] = useState(false)
  const [drivers, setDrivers] = useState<Driver[]>([])
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [savingId, setSavingId] = useState<number | null>(null)

  // New driver form
  const [newName, setNewName] = useState('')
  const [newCar, setNewCar] = useState('')
  const [adding, setAdding] = useState(false)

  const load = async () => {
    setLoading(true)
    setError('')
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      router.push('/auth/login')
      return
    }

    // Allow if env lists this user, or fall back to hardcoded id while testing
    const adminIds = (process.env.NEXT_PUBLIC_ADMIN_USER_IDS || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    // Temporary: put YOUR user id here if env is empty
    const fallbackAdmins: string[] = [
	  '7cd97acf-586e-4214-8486-8016a950d934',
	]

    const isAdmin =
      adminIds.includes(user.id) || fallbackAdmins.includes(user.id)

    if (!isAdmin) {
      setAllowed(false)
      setLoading(false)
      return
    }

    setAllowed(true)

    const { data, error: qErr } = await supabase
      .from('drivers')
      .select('id, name, car_number, standings_rank, is_active')
      .order('car_number', { ascending: true })

    if (qErr) setError(qErr.message)
    else setDrivers((data as Driver[]) || [])

    setLoading(false)
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const saveDriver = async (d: Driver) => {
    setSavingId(d.id)
    setError('')
    setMessage('')
    const { error: uErr } = await supabase
      .from('drivers')
      .update({
        name: d.name.trim(),
        car_number: String(d.car_number ?? '').trim(),
        standings_rank: d.standings_rank,
        is_active: d.is_active !== false,
      })
      .eq('id', d.id)

    if (uErr) setError(uErr.message)
    else setMessage(`Saved ${d.name}`)
    setSavingId(null)
  }

  const toggleActive = async (d: Driver) => {
    const next = { ...d, is_active: !(d.is_active !== false) }
    setDrivers((prev) => prev.map((x) => (x.id === d.id ? next : x)))
    await saveDriver(next)
  }

  const addDriver = async () => {
    if (!newName.trim() || !newCar.trim()) {
      setError('Name and car number required')
      return
    }
    setAdding(true)
    setError('')
    const { error: iErr } = await supabase.from('drivers').insert({
      name: newName.trim(),
      car_number: newCar.trim(),
      is_active: true,
      standings_rank: 999,
    })
    if (iErr) setError(iErr.message)
    else {
      setMessage(`Added ${newName.trim()}`)
      setNewName('')
      setNewCar('')
      await load()
    }
    setAdding(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    )
  }

  if (!allowed) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <p className="text-red-600">Not authorized.</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <h1 className="text-2xl font-bold">Admin · Drivers</h1>
          <Link href="/" className="text-blue-600 hover:underline text-sm">
            ← Home
          </Link>
        </div>

        <p className="text-sm text-gray-600">
          Changes here apply to <strong>all leagues</strong>. Do not delete
          drivers that have past assignments — mark them inactive instead.
        </p>

        {error && <p className="text-red-600 text-sm">{error}</p>}
        {message && <p className="text-green-700 text-sm">{message}</p>}

        {/* Add driver */}
        <div className="bg-white border rounded-xl p-4 space-y-3">
          <h2 className="font-semibold">Add driver</h2>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              className="border rounded-lg px-3 py-2 flex-1"
              placeholder="Driver name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
            <input
              className="border rounded-lg px-3 py-2 w-28"
              placeholder="Car #"
              value={newCar}
              onChange={(e) => setNewCar(e.target.value)}
            />
            <button
              type="button"
              onClick={addDriver}
              disabled={adding}
              className="bg-green-600 text-white px-4 py-2 rounded-lg disabled:opacity-50"
            >
              {adding ? 'Adding...' : 'Add'}
            </button>
          </div>
        </div>

        {/* List */}
        <div className="bg-white border rounded-xl overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-gray-500">
                <th className="p-3">Car</th>
                <th className="p-3">Name</th>
                <th className="p-3">Rank</th>
                <th className="p-3">Active</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody>
              {drivers.map((d) => (
                <tr
                  key={d.id}
                  className={`border-b last:border-0 ${
                    d.is_active === false ? 'bg-gray-50 opacity-70' : ''
                  }`}
                >
                  <td className="p-2">
                    <input
                      className="border rounded px-2 py-1 w-16"
                      value={d.car_number ?? ''}
                      onChange={(e) =>
                        setDrivers((prev) =>
                          prev.map((x) =>
                            x.id === d.id
                              ? { ...x, car_number: e.target.value }
                              : x
                          )
                        )
                      }
                    />
                  </td>
                  <td className="p-2">
                    <input
                      className="border rounded px-2 py-1 w-full min-w-[10rem]"
                      value={d.name}
                      onChange={(e) =>
                        setDrivers((prev) =>
                          prev.map((x) =>
                            x.id === d.id ? { ...x, name: e.target.value } : x
                          )
                        )
                      }
                    />
                  </td>
                  <td className="p-2">
                    <input
                      type="number"
                      className="border rounded px-2 py-1 w-20"
                      value={d.standings_rank ?? ''}
                      onChange={(e) =>
                        setDrivers((prev) =>
                          prev.map((x) =>
                            x.id === d.id
                              ? {
                                  ...x,
                                  standings_rank: e.target.value
                                    ? Number(e.target.value)
                                    : null,
                                }
                              : x
                          )
                        )
                      }
                    />
                  </td>
                  <td className="p-2">
                    <button
                      type="button"
                      onClick={() => toggleActive(d)}
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        d.is_active !== false
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {d.is_active !== false ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="p-2">
                    <button
                      type="button"
                      onClick={() => saveDriver(d)}
                      disabled={savingId === d.id}
                      className="bg-blue-600 text-white px-3 py-1 rounded text-xs disabled:opacity-50"
                    >
                      {savingId === d.id ? '...' : 'Save'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}