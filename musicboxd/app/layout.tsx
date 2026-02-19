import type { Metadata } from 'next'
import { Playfair_Display, DM_Sans } from 'next/font/google'
import './globals.css'
import { Providers } from './providers'
import { Navbar } from '@/components/Navbar'
import { Toaster } from '@/components/ui/Toaster'

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-display',
  weight: ['400', '500', '600', '700', '800'],
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-body',
  weight: ['300', '400', '500', '600', '700'],
})

export const metadata: Metadata = {
  title: 'Musicboxd — Track What You Listen',
  description: 'Log, rate, and review your music. The social network for music lovers.',
  keywords: ['music', 'reviews', 'ratings', 'letterboxd for music', 'track music'],
  openGraph: {
    title: 'Musicboxd',
    description: 'Log, rate, and review your music.',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${playfair.variable} ${dmSans.variable} font-body bg-bg-primary text-text-primary antialiased`}>
        <Providers>
          <div className="min-h-screen flex flex-col">
            <Navbar />
            <main className="flex-1">
              {children}
            </main>
            <footer className="border-t border-border py-8 mt-16">
              <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="font-display text-xl font-bold text-accent-green">Musicboxd</span>
                  <span className="text-text-muted text-sm">— Track what you listen</span>
                </div>
                <p className="text-text-muted text-sm">
                  Music data powered by{' '}
                  <a href="https://spotify.com" target="_blank" rel="noopener noreferrer" className="text-accent-green hover:underline">
                    Spotify
                  </a>
                </p>
              </div>
            </footer>
          </div>
          <Toaster />
        </Providers>
      </body>
    </html>
  )
}
