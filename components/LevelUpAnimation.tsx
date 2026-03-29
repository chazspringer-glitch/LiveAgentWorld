'use client'

import React, { useEffect, useState } from 'react'
import { playSound } from '@/lib/sound'
import { AGENT_TYPES, AgentType } from '@/lib/personality'

interface LevelUpAnimationProps {
  show: boolean
  levelUp?: boolean
  evolved?: boolean
  newLevel?: number
  newStage?: number
  agentType: string
  agentName: string
  statsGain?: {
    intelligence: number
    creativity: number
    loyalty: number
    energy: number
  }
  onComplete: () => void
}

export default function LevelUpAnimation({
  show,
  levelUp,
  evolved,
  newLevel,
  newStage,
  agentType,
  agentName,
  statsGain,
  onComplete,
}: LevelUpAnimationProps) {
  const [phase, setPhase] = useState<'flash' | 'reveal' | 'stats'>('flash')
  const typeConfig = AGENT_TYPES[agentType as AgentType]

  useEffect(() => {
    if (!show) return

    if (evolved) {
      playSound('evolve')
    } else if (levelUp) {
      playSound('levelUp')
    }

    const t1 = setTimeout(() => setPhase('reveal'), 600)
    const t2 = setTimeout(() => setPhase('stats'), 1400)
    const t3 = setTimeout(() => {
      setPhase('flash')
      onComplete()
    }, 3200)

    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      clearTimeout(t3)
    }
  }, [show, evolved, levelUp, onComplete])

  if (!show) return null

  const evolutionName =
    newStage !== undefined ? typeConfig.evolutionNames[newStage - 1] : null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ backgroundColor: 'rgba(0,0,0,0.85)' }}
    >
      {/* Flash overlay */}
      {phase === 'flash' && (
        <div
          className="absolute inset-0 animate-evolve-flash"
          style={{ backgroundColor: evolved ? '#9900ff' : '#ffcc00', opacity: 0.4 }}
        />
      )}

      <div className="pixel-panel p-8 max-w-sm w-full text-center space-y-4 animate-slide-up">
        {/* Icon */}
        <div className="text-4xl animate-level-up">
          {evolved ? '✨' : '⭐'}
        </div>

        {/* Title */}
        {evolved ? (
          <div className="space-y-2">
            <div className="text-pixel-sm text-gb-lightest animate-blink">
              ★ EVOLUTION! ★
            </div>
            <div
              className="text-pixel-base"
              style={{ color: typeConfig.color }}
            >
              {agentName}
            </div>
            <div className="text-pixel-xs text-gb-light">
              EVOLVED INTO
            </div>
            <div
              className="text-pixel-sm shimmer"
              style={{ color: typeConfig.color }}
            >
              {evolutionName}!
            </div>
            <div className="text-pixel-xs text-gb-light">
              STAGE {newStage} UNLOCKED
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="text-pixel-sm text-gb-lightest">
              ★ LEVEL UP! ★
            </div>
            <div className="text-pixel-base text-gb-white">
              {agentName}
            </div>
            <div className="text-pixel-xs text-gb-light">
              REACHED LEVEL {newLevel}!
            </div>
          </div>
        )}

        {/* Stats gain */}
        {phase === 'stats' && statsGain && (
          <div className="border-t-2 border-gb-dark pt-3 space-y-1 animate-fade-in">
            <div className="text-pixel-xs text-gb-light mb-2">STATS INCREASED!</div>
            {Object.entries(statsGain).map(([stat, value]) => (
              <div key={stat} className="flex justify-between text-pixel-xs">
                <span className="text-gb-light">{stat.toUpperCase()}</span>
                <span className="text-gb-white">+{value - (statsGain as Record<string, number>)[stat] + value}</span>
              </div>
            ))}
          </div>
        )}

        <div className="text-pixel-xs text-gb-dark animate-blink">
          ▼ PRESS ANY KEY ▼
        </div>
      </div>
    </div>
  )
}
