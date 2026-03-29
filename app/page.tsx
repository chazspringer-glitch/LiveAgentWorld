'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import AgentCard from '@/components/AgentCard'
import PixelButton from '@/components/PixelButton'
import { playSound } from '@/lib/sound'

interface Agent {
  id: string
  name: string
  agentType: string
  evolutionStage: number
  level: number
  experience: number
  intelligence: number
  creativity: number
  loyalty: number
  energy: number
  totalChats: number
  totalTrainings: number
  createdAt: string
}

export default function HomePage() {
  const router = useRouter()
  const [agents, setAgents] = useState<Agent[]>([])
  const [loading, setLoading] = useState(true)
  const [blink, setBlink] = useState(true)

  useEffect(() => {
    fetchAgents()
    const blinkInterval = setInterval(() => setBlink((b) => !b), 700)
    return () => clearInterval(blinkInterval)
  }, [])

  const fetchAgents = async () => {
    try {
      const res = await fetch('/api/agents')
      if (res.ok) {
        const data = await res.json()
        setAgents(data)
      }
    } catch (err) {
      console.error('Failed to load agents:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* ── Header / Title Screen ────────────────────────────────── */}
      <header className="border-b-4 border-gb-light px-4 py-6 text-center screen-glow">
        <div className="max-w-4xl mx-auto">
          {/* Title */}
          <div className="mb-2">
            <h1 className="text-pixel-xl text-gb-lightest glow-text-green tracking-wider">
              DIGITAL CREATURE LAB
            </h1>
          </div>
          <div className="text-pixel-xs text-gb-light mb-4">
            ◆ AI AGENT EVOLUTION SYSTEM ◆ v1.0
          </div>

          {/* Decorative pixels */}
          <div className="flex justify-center gap-1 mb-4">
            {Array.from({ length: 16 }).map((_, i) => (
              <div
                key={i}
                className="w-3 h-3"
                style={{
                  backgroundColor:
                    i % 2 === 0 ? 'var(--gb-light)' : 'var(--gb-dark)',
                }}
              />
            ))}
          </div>

          <div className="text-pixel-xs text-gb-light">
            CREATE • TRAIN • EVOLVE • CONQUER
          </div>
        </div>
      </header>

      {/* ── Main Content ─────────────────────────────────────────── */}
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-8">
        {/* Env warning if no API key */}
        {!loading && (
          <div className="mb-4 border border-gb-dark p-2 text-center">
            <span className="text-gb-dark" style={{ fontSize: '7px' }}>
              ⚠ ENSURE OPENAI_API_KEY IS SET IN .env FOR FULL FUNCTIONALITY
            </span>
          </div>
        )}

        {/* Section header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-pixel-sm text-gb-lightest">YOUR CREATURES</h2>
            <p className="text-pixel-xs text-gb-light mt-1">
              {agents.length === 0
                ? 'NO CREATURES FOUND'
                : `${agents.length} CREATURE${agents.length !== 1 ? 'S' : ''} ACTIVE`}
            </p>
          </div>
          <PixelButton
            onClick={() => {
              playSound('confirm')
              router.push('/create')
            }}
            variant="primary"
            size="md"
          >
            + NEW CREATURE
          </PixelButton>
        </div>

        {/* Loading state */}
        {loading && (
          <div className="flex items-center justify-center py-20">
            <div className="text-center space-y-4">
              <div className="text-pixel-base text-gb-lightest animate-blink">
                LOADING...
              </div>
              <div className="flex gap-1 justify-center">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="w-4 h-4 bg-gb-light animate-blink"
                    style={{ animationDelay: `${i * 0.2}s` }}
                  />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Empty state */}
        {!loading && agents.length === 0 && (
          <div className="pixel-panel p-10 text-center space-y-6">
            <div className="text-pixel-2xl">🥚</div>
            <div className="space-y-2">
              <p className="text-pixel-sm text-gb-lightest">
                NO CREATURES YET!
              </p>
              <p className="text-pixel-xs text-gb-light">
                CREATE YOUR FIRST AI COMPANION
              </p>
              <p className="text-pixel-xs text-gb-dark">
                TRAIN IT. EVOLVE IT. UNLEASH IT.
              </p>
            </div>
            <PixelButton
              onClick={() => router.push('/create')}
              variant="primary"
              size="lg"
            >
              ▶ BEGIN YOUR JOURNEY
            </PixelButton>
            <div className="text-pixel-xs text-gb-dark animate-blink">
              {blink ? '▼ PRESS ANY KEY ▼' : '             '}
            </div>
          </div>
        )}

        {/* Agent grid */}
        {!loading && agents.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {agents.map((agent) => (
              <AgentCard key={agent.id} agent={agent} />
            ))}
          </div>
        )}
      </main>

      {/* ── Footer ───────────────────────────────────────────────── */}
      <footer className="border-t-2 border-gb-dark px-4 py-3 text-center">
        <div className="flex flex-wrap items-center justify-center gap-4">
          <span className="text-pixel-xs text-gb-dark">
            DIGITAL CREATURE LAB © 2025
          </span>
          <span className="text-pixel-xs text-gb-dark">|</span>
          <span className="text-pixel-xs text-gb-dark">
            POWERED BY GPT-4o-mini
          </span>
          <span className="text-pixel-xs text-gb-dark">|</span>
          <span className="text-pixel-xs text-gb-dark">
            BUILT WITH NEXT.JS + PRISMA
          </span>
        </div>
      </footer>
    </div>
  )
}
