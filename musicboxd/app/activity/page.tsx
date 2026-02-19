'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import Image from 'next/image'
import Link from 'next/link'
import { Heart, Headphones, BookOpen, Users, Globe, User } from 'lucide-react'
import { StarDisplay } from '@/components/ui/StarRating'
import { timeAgo } from '@/lib/utils'

type FeedType = 'global' | 'following'

export default function ActivityPage() {
  const { data: session } = useSession()
  const [feedType, setFeedType] = useState<FeedType>('global')
  const [activities, setActivities] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        const res = await fetch(`/api/activity?type=${feedType}&limit=30`)
        const data = await res.json()
        setActivities(data.activities || [])
      } catch {}
      setLoading(false)
    }
    load()
  }, [feedType])

  async function handleLike(reviewId: string, idx: number) {
    if (!session) return
    const res = await fetch(`/api/reviews/${reviewId}/like`, { method: 'POST' })
    const data = await res.json()
    setActivities(prev => prev.map((a, i) =>
      i === idx && a.review
        ? { ...a, review: { ...a.review, likedByMe: data.liked, _count: { likes: a.review._count.likes + (data.liked ? 1 : -1) } } }
        : a
    ))
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 page-enter">
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-3xl font-bold text-text-primary">Activity</h1>

        <div className="flex items-center gap-1 bg-bg-card border border-border rounded-xl p-1">
          <button
            onClick={() => setFeedType('global')}
            className={`flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg transition-all ${
              feedType === 'global' ? 'bg-accent-green text-bg-primary font-medium' : 'text-text-muted hover:text-text-primary'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            Global
          </button>
          {session && (
            <button
              onClick={() => setFeedType('following')}
              className={`flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg transition-all ${
                feedType === 'following' ? 'bg-accent-green text-bg-primary font-medium' : 'text-text-muted hover:text-text-primary'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Following
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="bg-bg-card border border-border rounded-2xl p-5 animate-pulse">
              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-full bg-bg-tertiary shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 bg-bg-tertiary rounded w-1/3" />
                  <div className="h-3 bg-bg-tertiary rounded w-full" />
                  <div className="h-3 bg-bg-tertiary rounded w-2/3" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : activities.length === 0 ? (
        <div className="text-center py-16 text-text-muted">
          <Users className="w-10 h-10 mx-auto mb-3 opacity-50" />
          <p className="font-medium mb-1">No activity yet</p>
          {feedType === 'following' && <p className="text-sm">Follow people to see their activity here</p>}
        </div>
      ) : (
        <div className="space-y-3">
          {activities.map((activity, idx) => (
            <ActivityCard
              key={activity.id}
              activity={activity}
              onLike={activity.review ? () => handleLike(activity.review.id, idx) : undefined}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function ActivityCard({ activity, onLike }: { activity: any; onLike?: () => void }) {
  const { user, log, review, type } = activity

  return (
    <div className="bg-bg-card border border-border rounded-2xl p-5 hover:border-border-light transition-colors animate-fade-in">
      <div className="flex gap-3">
        <Link href={`/profile/${user.username}`} className="shrink-0">
          <div className="w-10 h-10 rounded-full bg-accent-green/20 border border-accent-green/30 flex items-center justify-center text-accent-green font-bold text-sm">
            {user.username[0].toUpperCase()}
          </div>
        </Link>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <Link href={`/profile/${user.username}`} className="font-medium text-text-primary hover:text-accent-green transition-colors">
              {user.displayName || user.username}
            </Link>
            <span className="text-text-muted text-sm">
              {type === 'log' && (
                <span className="flex items-center gap-1">
                  <Headphones className="w-3.5 h-3.5" /> logged a track
                </span>
              )}
              {type === 'review' && (
                <span className="flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5" /> reviewed a track
                </span>
              )}
              {type === 'follow' && (
                <span className="flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" /> followed someone
                </span>
              )}
            </span>
            <span className="text-text-muted text-xs ml-auto">{timeAgo(activity.createdAt)}</span>
          </div>

          {log && (
            <Link href={`/track/${log.spotifyTrackId}`} className="flex items-center gap-3 p-3 bg-bg-tertiary rounded-xl hover:bg-border transition-colors">
              {log.albumArt && (
                <Image src={log.albumArt} alt="" width={40} height={40} className="rounded shrink-0" />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-text-primary truncate">{log.trackName}</p>
                <p className="text-xs text-text-muted truncate">{log.artistName} · {log.albumName}</p>
                {log.rating && (
                  <div className="flex items-center gap-1 mt-1">
                    <StarDisplay rating={log.rating} />
                    {log.relistened && <span className="text-xs text-text-muted border border-border rounded-full px-1.5">relistened</span>}
                  </div>
                )}
              </div>
            </Link>
          )}

          {review && !log && (
            <Link href={`/track/${review.spotifyTrackId}`} className="block">
              <div className="flex items-start gap-3 p-3 bg-bg-tertiary rounded-xl hover:bg-border transition-colors">
                {review.albumArt && (
                  <Image src={review.albumArt} alt="" width={40} height={40} className="rounded shrink-0 mt-0.5" />
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-text-primary">{review.trackName}</p>
                  {review.rating && <p className="text-xs text-accent-green">{(review.rating/2).toFixed(1)} ★</p>}
                  <p className="text-sm text-text-secondary mt-1 italic">&ldquo;{review.content}&rdquo;</p>
                </div>
              </div>
            </Link>
          )}

          {review && onLike && (
            <button
              onClick={onLike}
              className={`flex items-center gap-1.5 text-xs mt-2 transition-colors ${
                review.likes?.length > 0 ? 'text-red-400' : 'text-text-muted hover:text-red-400'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${review.likes?.length > 0 ? 'fill-current' : ''}`} />
              {review._count?.likes > 0 && <span>{review._count.likes}</span>}
              Like
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
