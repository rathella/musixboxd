import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { ProfileClient } from './ProfileClient'
import { Calendar, Music, BookOpen, Users } from 'lucide-react'
import { format } from 'date-fns'

interface Props {
  params: { username: string }
}

export default async function ProfilePage({ params }: Props) {
  const session = await getServerSession(authOptions)
  const currentUserId = (session?.user as any)?.id

  const user = await prisma.user.findUnique({
    where: { username: params.username },
    include: {
      _count: {
        select: { logs: true, reviews: true, followers: true, following: true, lists: true },
      },
      followers: currentUserId ? { where: { followerId: currentUserId } } : false,
    },
  })

  if (!user) notFound()

  const isFollowing = (user.followers as any[])?.length > 0
  const isOwn = currentUserId === user.id

  // Recent logs
  const recentLogs = await prisma.log.findMany({
    where: { userId: user.id },
    orderBy: { listenedAt: 'desc' },
    take: 16,
    include: { review: { select: { id: true } } },
  })

  // Recent reviews
  const recentReviews = await prisma.review.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    take: 5,
    include: {
      _count: { select: { likes: true } },
    },
  })

  return (
    <div className="page-enter">
      {/* Profile Header */}
      <div className="border-b border-border bg-bg-secondary">
        <div className="max-w-6xl mx-auto px-4 py-10">
          <div className="flex flex-col md:flex-row gap-6 items-start">
            {/* Avatar */}
            <div className="w-24 h-24 rounded-2xl bg-accent-green/20 border-2 border-accent-green/30 flex items-center justify-center text-accent-green text-4xl font-bold font-display shrink-0 overflow-hidden">
              {user.avatarUrl ? (
                <Image src={user.avatarUrl} alt={user.username} width={96} height={96} className="object-cover" />
              ) : (
                user.username[0].toUpperCase()
              )}
            </div>

            {/* Info */}
            <div className="flex-1">
              <div className="flex flex-col md:flex-row md:items-center gap-3 mb-2">
                <h1 className="font-display text-3xl font-bold text-text-primary">
                  {user.displayName || user.username}
                </h1>
                <span className="text-text-muted">@{user.username}</span>
              </div>

              {user.bio && (
                <p className="text-text-secondary mb-4 max-w-lg">{user.bio}</p>
              )}

              <div className="flex flex-wrap items-center gap-6 text-sm">
                <span className="flex items-center gap-1.5 text-text-muted">
                  <Calendar className="w-4 h-4" />
                  Member since {format(user.createdAt, 'MMMM yyyy')}
                </span>
                <Link href={`/profile/${user.username}/followers`} className="text-text-secondary hover:text-text-primary transition-colors">
                  <span className="font-bold text-text-primary">{user._count.followers}</span> followers
                </Link>
                <Link href={`/profile/${user.username}/following`} className="text-text-secondary hover:text-text-primary transition-colors">
                  <span className="font-bold text-text-primary">{user._count.following}</span> following
                </Link>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2 shrink-0">
              {!isOwn && session && (
                <ProfileClient username={user.username} isFollowing={isFollowing} />
              )}
              {isOwn && (
                <Link href="/settings" className="px-4 py-2 border border-border rounded-xl text-sm text-text-secondary hover:text-text-primary hover:border-border-light transition-colors">
                  Edit profile
                </Link>
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mt-8 border-t border-border pt-6">
            {[
              { label: 'Tracks logged', value: user._count.logs, icon: Music },
              { label: 'Reviews', value: user._count.reviews, icon: BookOpen },
              { label: 'Lists', value: user._count.lists, icon: Users },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="text-center">
                <p className="font-display text-3xl font-bold text-text-primary">{value}</p>
                <p className="text-xs text-text-muted mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 py-8 grid lg:grid-cols-3 gap-8">
        {/* Recent tracks */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="font-display text-xl font-bold text-text-primary">Recent listens</h2>

          {recentLogs.length === 0 ? (
            <div className="text-center py-12 bg-bg-card border border-dashed border-border rounded-2xl text-text-muted text-sm">
              No tracks logged yet
            </div>
          ) : (
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
              {recentLogs.map(log => (
                <Link key={log.id} href={`/track/${log.spotifyTrackId}`} className="group">
                  <div className="aspect-square rounded-lg overflow-hidden bg-bg-tertiary relative">
                    {log.albumArt && (
                      <Image src={log.albumArt} alt={log.trackName} fill className="object-cover group-hover:scale-105 transition-transform" />
                    )}
                    {log.rating && (
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent px-1 py-0.5">
                        <p className="text-accent-green text-xs text-center">{(log.rating / 2).toFixed(1)}</p>
                      </div>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Recent reviews */}
        <div className="space-y-4">
          <h2 className="font-display text-xl font-bold text-text-primary">Recent reviews</h2>

          {recentReviews.length === 0 ? (
            <div className="text-center py-8 text-text-muted text-sm bg-bg-card border border-dashed border-border rounded-xl">
              No reviews yet
            </div>
          ) : (
            <div className="space-y-3">
              {recentReviews.map(review => (
                <Link key={review.id} href={`/track/${review.spotifyTrackId}`} className="block bg-bg-card border border-border rounded-xl p-4 hover:border-border-light transition-colors">
                  <div className="flex gap-3">
                    {review.albumArt && (
                      <Image src={review.albumArt} alt="" width={40} height={40} className="rounded shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text-primary truncate">{review.trackName}</p>
                      <p className="text-xs text-text-muted truncate">{review.artistName}</p>
                      {review.rating && (
                        <p className="text-accent-green text-xs mt-0.5">{(review.rating / 2).toFixed(1)} ★</p>
                      )}
                      <p className="text-xs text-text-secondary mt-1 line-clamp-2">{review.content}</p>
                    </div>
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
