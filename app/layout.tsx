import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'DIGITAL CREATURE LAB — AI Agent Dashboard',
  description:
    'A retro Pokémon-style AI dashboard where you create, train, and evolve autonomous AI agents.',
  keywords: ['AI', 'agents', 'pokemon', 'gameboy', 'evolution', 'digital creatures'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-gb-darkest min-h-screen scanlines">
        {/* Ambient screen glow */}
        <div
          className="fixed inset-0 pointer-events-none z-0"
          style={{
            background:
              'radial-gradient(ellipse at 50% 0%, #9bbc0f0a 0%, transparent 70%)',
          }}
        />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  )
}
