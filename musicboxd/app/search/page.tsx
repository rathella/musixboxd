'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { Search, Music, Mic2, Disc, Filter } from 'lucide-react'
import { TrackCard } from '@/components/TrackCard'
import { SearchBar } from '@/components/SearchBar'

type Tab = 'tracks' | 'artists' | 'albums'

export default function SearchPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const q = searchParams.get('q') || ''
  const [tab, setTab] = useState<Tab>('tracks')
  const [results, setResults] = useState<any>({ tracks: [], artists: [], albums: [] })
  const [loading, setLoading] = useState(false)

  const doSearch = useCallback(async (query: string) => {
    if (!query.trim()) return
    setLoading(true)
    try {
      const res = await fetch(`/api/spotify/search?q=${encodeURIComponent(query)}&type=all`)
      const data = await res.json()
      setResults(data)
    } catch {}
    setLoading(false)
  }, [])

  useEffect(() => {
    doSearch(q)
  }, [q, doSearch])

  const tabs = [
    { id: 'tracks' as Tab, label: 'Tracks', icon: Music, count: results.tracks?.length },
    { id: 'artists' as Tab, label: 'Artists', icon: Mic2, count: results.artists?.length },
    { id: 'albums' as Tab, label: 'Albums', icon: Disc, count: results.albums?.length },
  ]

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6 page-enter">
      <div>
        <h1 className="font-display text-3xl font-bold text-text-primary mb-4">
          {q ? `Results for "${q}"` : 'Search Music'}
        </h1>
        <SearchBar placeholder="Search tracks, artists, albums..." />
      </div>

      {q && (
        <>
          {/* Tabs */}
          <div className="flex items-center gap-1 border-b border-border">
            {tabs.map(({ id, label, icon: Icon, count }) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-all border-b-2 -mb-px ${
                  tab === id
                    ? 'border-accent-green text-accent-green'
                    : 'border-transparent text-text-muted hover:text-text-primary'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
                {count > 0 && <span className="text-xs bg-bg-tertiary px-1.5 py-0.5 rounded-full">{count}</span>}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-4">
              {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="bg-bg-card border border-border rounded-xl overflow-hidden animate-pulse">
                  <div className="aspect-square bg-bg-tertiary" />
                  <div className="p-3 space-y-2">
                    <div className="h-3 bg-bg-tertiary rounded" />
                    <div className="h-2.5 bg-bg-tertiary rounded w-2/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              {tab === 'tracks' && (
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-4">
                  {results.tracks?.map((track: any) => (
                    <TrackCard key={track.id} track={track} />
                  ))}
                </div>
              )}

              {tab === 'artists' && (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {results.artists?.map((artist: any) => (
                    <Link key={artist.id} href={`/artist/${artist.id}`} className="group bg-bg-card border border-border rounded-2xl p-5 flex flex-col items-center gap-3 text-center hover:border-border-light transition-all">
                      <div className="w-20 h-20 rounded-full overflow-hidden bg-bg-tertiary">
                        {artist.images?.[1]?.url && (
                          <Image src={artist.images[1].url} alt={artist.name} width={80} height={80} className="object-cover group-hover:scale-105 transition-transform" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium text-text-primary group-hover:text-accent-green transition-colors">{artist.name}</p>
                        <p className="text-xs text-text-muted capitalize">{artist.genres?.[0] || 'Artist'}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}

              {tab === 'albums' && (
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-4">
                  {results.albums?.map((album: any) => (
                    <Link key={album.id} href={`/album/${album.id}`} className="group">
                      <div className="aspect-square rounded-xl overflow-hidden bg-bg-tertiary mb-2 relative">
                        {album.images?.[1]?.url && (
                          <Image src={album.images[1].url} alt={album.name} fill className="object-cover group-hover:scale-105 transition-transform duration-300" />
                        )}
                      </div>
                      <p className="text-sm font-medium text-text-primary truncate group-hover:text-accent-green transition-colors">
                        {album.name}
                      </p>
                      <p className="text-xs text-text-muted truncate">
                        {album.artists?.map((a: any) => a.name).join(', ')} · {album.release_date?.slice(0, 4)}
                      </p>
                    </Link>
                  ))}
                </div>
              )}

              {results[tab]?.length === 0 && (
                <div className="text-center py-16 text-text-muted">
                  No {tab} found for &quot;{q}&quot;
                </div>
              )}
            </>
          )}
        </>
      )}

      {!q && (
        <div className="text-center py-20">
          <Search className="w-12 h-12 text-text-muted mx-auto mb-4" />
          <p className="text-text-muted">Search for tracks, artists, and albums to log and review</p>
        </div>
      )}
    </div>
  )
}
