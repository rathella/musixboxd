'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { LogTrackModal } from '@/components/LogTrackModal'
import { StarDisplay } from '@/components/ui/StarRating'
import { Heart, Headphones, BookOpen, RotateCcw } from 'lucide-react'
import { timeAgo, formatRating } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface Props {
  track: any
  userLog: {
    id: string
    rating: number | null
    relistened: boolean
    review: { id: string; content: string } | null
  } | null
  reviews: {
    id: string
    content: string
    rating: number | null
    createdAt: string
    user: { id: string; username: string; displayName: string | null; avatarUrl: string | null }
    likeCount: number
    likedByMe: boolean
  }[]
  isLoggedIn: boolean
}

export function TrackPageClient({ track, userLog: initialLog, reviews: initialReviews, isLoggedIn }: Props) {
  const router = useRouter()
  const [showModal, setShowModal] = useState(false)
  const [userLog, setUserLog] = useState(initialLog)
  const [reviews, setReviews] = useState(initialReviews)

  function handleLogSuccess() {
    router.refresh()
  }

  async function handleLike(reviewId: string) {
    if (!isLoggedIn) { router.push('/login'); return }

    const res = await fetch(`/api/reviews/${reviewId}/like`, { method: 'POST' })
    const data = await res.json()

    setReviews(prev => prev.map(r =>
      r.id === reviewId
        ? { ...r, likedByMe: data.liked, likeCount: r.likeCount + (data.liked ? 1 : -1) }
        : r
    ))
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      {/* Log/Action bar */}
      <div className="flex items-center gap-4 p-4 bg-bg-card border border-border rounded-2xl">
        {userLog ? (
          <div className="flex items-center gap-4 flex-1">
            <div className="flex items-center gap-2 text-accent-green">
              <Headphones className="w-5 h-5" />
              <span className="font-medium text-sm">You&apos;ve logged this</span>
            </div>
            {userLog.relistened && (
              <span className="flex items-center gap-1 text-xs text-text-muted border border-border rounded-full px-2 py-0.5">
                <RotateCcw className="w-3 h-3" /> Relistened
              </span>
            )}
            {userLog.rating && (
              <div className="flex items-center gap-2">
                <StarDisplay rating={userLog.rating} />
                <span className="text-sm text-text-muted">{formatRating(userLog.rating)}</span>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1">
            <p className="text-sm text-text-secondary">Have you listened to this track?</p>
          </div>
        )}

        <button
          onClick={() => {
            if (!isLoggedIn) { router.push('/login'); return }
            setShowModal(true)
          }}
          className={cn(
            'flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all',
            userLog
              ? 'bg-bg-tertiary border border-border text-text-secondary hover:border-accent-green/50 hover:text-accent-green'
              : 'bg-accent-green text-bg-primary hover:bg-accent-green-dim'
          )}
        >
          <Headphones className="w-4 h-4" />
          {userLog ? 'Update log' : 'Log this track'}
        </button>

        {userLog?.review ? (
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm border border-accent-purple/30 text-accent-purple hover:bg-accent-purple/10 transition-all"
          >
            <BookOpen className="w-4 h-4" />
            Edit review
          </button>
        ) : (
          <button
            onClick={() => {
              if (!isLoggedIn) { router.push('/login'); return }
              setShowModal(true)
            }}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm border border-border text-text-muted hover:text-text-primary hover:border-border-light transition-all"
          >
            <BookOpen className="w-4 h-4" />
            Write review
          </button>
        )}
      </div>

      {/* Reviews */}
      <div className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-text-primary">
          Reviews {reviews.length > 0 && <span className="text-text-muted text-lg">({reviews.length})</span>}
        </h2>

        {reviews.length === 0 ? (
          <div className="text-center py-12 bg-bg-card border border-dashed border-border rounded-2xl">
            <BookOpen className="w-8 h-8 text-text-muted mx-auto mb-3" />
            <p className="text-text-muted">No reviews yet. Be the first to review this track.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map(review => (
              <div key={review.id} className="bg-bg-card border border-border rounded-2xl p-5 hover:border-border-light transition-colors">
                <div className="flex items-start gap-3">
                  <Link href={`/profile/${review.user.username}`}>
                    <div className="w-9 h-9 rounded-full bg-accent-green/20 border border-accent-green/30 flex items-center justify-center text-accent-green text-sm font-bold shrink-0">
                      {review.user.username[0].toUpperCase()}
                    </div>
                  </Link>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-2">
                      <Link href={`/profile/${review.user.username}`} className="font-medium text-text-primary hover:text-accent-green transition-colors">
                        {review.user.displayName || review.user.username}
                      </Link>
                      {review.rating && <StarDisplay rating={review.rating} />}
                      <span className="text-xs text-text-muted">{timeAgo(review.createdAt)}</span>
                    </div>

                    <p className="text-text-secondary text-sm leading-relaxed">{review.content}</p>

                    <div className="flex items-center gap-4 mt-3">
                      <button
                        onClick={() => handleLike(review.id)}
                        className={cn(
                          'flex items-center gap-1.5 text-xs transition-colors',
                          review.likedByMe ? 'text-red-400' : 'text-text-muted hover:text-red-400'
                        )}
                      >
                        <Heart className={cn('w-3.5 h-3.5', review.likedByMe && 'fill-current')} />
                        {review.likeCount > 0 && review.likeCount}
                        <span className="sr-only">likes</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Log modal */}
      {showModal && (
        <LogTrackModal
          track={track}
          existingLog={userLog || undefined}
          onClose={() => setShowModal(false)}
          onSuccess={handleLogSuccess}
        />
      )}
    </div>
  )
}
