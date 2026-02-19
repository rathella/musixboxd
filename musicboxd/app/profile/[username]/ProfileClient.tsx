'use client'

import { useState } from 'react'
import { UserPlus, UserCheck } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Props {
  username: string
  isFollowing: boolean
}

export function ProfileClient({ username, isFollowing: initial }: Props) {
  const [isFollowing, setIsFollowing] = useState(initial)
  const [loading, setLoading] = useState(false)

  async function toggleFollow() {
    setLoading(true)
    try {
      const res = await fetch(`/api/users/${username}/follow`, { method: 'POST' })
      const data = await res.json()
      setIsFollowing(data.following)
    } catch {}
    setLoading(false)
  }

  return (
    <button
      onClick={toggleFollow}
      disabled={loading}
      className={cn(
        'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all disabled:opacity-50',
        isFollowing
          ? 'bg-bg-tertiary border border-border text-text-secondary hover:border-red-500/50 hover:text-red-400'
          : 'bg-accent-green text-bg-primary hover:bg-accent-green-dim'
      )}
    >
      {isFollowing ? (
        <>
          <UserCheck className="w-4 h-4" />
          Following
        </>
      ) : (
        <>
          <UserPlus className="w-4 h-4" />
          Follow
        </>
      )}
    </button>
  )
}
