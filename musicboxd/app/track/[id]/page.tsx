import { Suspense } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getTrack, formatDuration } from '@/lib/spotify'
import { prisma } from '@/lib/prisma'
import { TrackPageClient } from './TrackPageClient'
import { Star, Clock, ExternalLink, Music2 } from 'lucide-react'

interface Props {
  params: { id: string }
}

export default async function TrackPage({ params }: Props) {
  const session = await getServerSession(authOptions)
  const userId = (session?.user as any)?.id

  const track = await getTrack(params.id)
  if (!track) notFound()

  const artwork = track.album.images[0]?.url

  // Get stats from DB
  const [logCount, reviewCount, avgRating, userLog] = await Promise.all([
    prisma.log.count({ where: { spotifyTrackId: params.id } }),
    prisma.review.count({ where: { spotifyTrackId: params.id } }),
    prisma.log.aggregate({
      where: { spotifyTrackId: params.id, rating: { not: null } },
      _avg: { rating: true },
      _count: { rating: true },
    }),
    userId ? prisma.log.findFirst({
      where: { userId, spotifyTrackId: params.id },
      include: { review: { select: { id: true, content: true } } },
      orderBy: { listenedAt: 'desc' },
    }) : null,
  ])

  const reviews = await prisma.review.findMany({
    where: { spotifyTrackId: params.id },
    include: {
      user: { select: { id: true, username: true, displayName: true, avatarUrl: true } },
      _count: { select: { likes: true } },
      likes: userId ? { where: { userId } } : false,
    },
    orderBy: { createdAt: 'desc' },
    take: 10,
  })

  const avgStars = avgRating._avg.rating ? (avgRating._avg.rating / 2).toFixed(1) : null

  return (
    <div className="page-enter">
      {/* Hero */}
      <div className="relative overflow-hidden border-b border-border">
        {artwork && (
          <div className="absolute inset-0">
            <Image src={artwork} alt="" fill className="object-cover opacity-10 scale-110 blur-2xl" />
            <div className="absolute inset-0 bg-gradient-to-b from-bg-primary/50 via-bg-primary/80 to-bg-primary" />
          </div>
        )}

        <div className="relative max-w-6xl mx-auto px-4 py-12">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            {/* Artwork */}
            <div className="shrink-0">
              <div className="w-48 h-48 md:w-64 md:h-64 rounded-2xl overflow-hidden shadow-2xl bg-bg-tertiary">
                {artwork && <Image src={artwork} alt={track.name} width={256} height={256} className="object-cover" />}
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="text-accent-green text-sm font-medium mb-1 uppercase tracking-wider">Track</p>
              <h1 className="font-display text-4xl md:text-5xl font-bold text-text-primary leading-tight mb-3">
                {track.name}
              </h1>

              <div className="flex flex-wrap items-center gap-2 mb-4">
                {track.artists.map((artist, i) => (
                  <span key={artist.id}>
                    <Link href={`/artist/${artist.id}`} className="text-lg text-text-secondary hover:text-accent-green transition-colors">
                      {artist.name}
                    </Link>
                    {i < track.artists.length - 1 && <span className="text-text-muted">,</span>}
                  </span>
                ))}
                <span className="text-text-muted">·</span>
                <Link href={`/album/${track.album.id}`} className="text-text-secondary hover:text-accent-green transition-colors">
                  {track.album.name}
                </Link>
                <span className="text-text-muted">·</span>
                <span className="text-text-muted">{track.album.release_date?.slice(0, 4)}</span>
              </div>

              <div className="flex items-center gap-4 text-sm text-text-muted mb-6">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  {formatDuration(track.duration_ms)}
                </span>
                {avgStars && (
                  <span className="flex items-center gap-1.5 text-accent-green font-medium">
                    <Star className="w-3.5 h-3.5" />
                    {avgStars} avg ({avgRating._count.rating} ratings)
                  </span>
                )}
                <a href={track.external_urls.spotify} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1 hover:text-accent-green transition-colors">
                  <ExternalLink className="w-3.5 h-3.5" />
                  Spotify
                </a>
              </div>

              {/* Stats row */}
              <div className="flex items-center gap-6 mb-6 border-t border-border pt-4">
                <div className="text-center">
                  <p className="font-display text-2xl font-bold text-text-primary">{logCount}</p>
                  <p className="text-xs text-text-muted">Listeners</p>
                </div>
                <div className="text-center">
                  <p className="font-display text-2xl font-bold text-text-primary">{reviewCount}</p>
                  <p className="text-xs text-text-muted">Reviews</p>
                </div>
                {avgStars && (
                  <div className="text-center">
                    <p className="font-display text-2xl font-bold text-accent-green">{avgStars}</p>
                    <p className="text-xs text-text-muted">Avg rating</p>
                  </div>
                )}
              </div>

              {/* Preview */}
              {track.preview_url && (
                <div className="mb-4">
                  <p className="text-xs text-text-muted mb-2">30s preview</p>
                  <audio controls className="h-8 w-full max-w-xs opacity-80">
                    <source src={track.preview_url} type="audio/mpeg" />
                  </audio>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Client interactive section */}
      <TrackPageClient
        track={track}
        userLog={userLog ? {
          id: userLog.id,
          rating: userLog.rating,
          relistened: userLog.relistened,
          review: userLog.review,
        } : null}
        reviews={reviews.map(r => ({
          id: r.id,
          content: r.content,
          rating: r.rating,
          createdAt: r.createdAt.toISOString(),
          user: r.user,
          likeCount: r._count.likes,
          likedByMe: (r.likes as any[])?.length > 0,
        }))}
        isLoggedIn={!!session}
      />
    </div>
  )
}
