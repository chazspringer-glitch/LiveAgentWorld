'use client'

import React, { useState } from 'react'
import PixelButton from './PixelButton'
import { playSound } from '@/lib/sound'
import { AGENT_TYPES, AgentType } from '@/lib/personality'

interface TrainingPanelProps {
  agentId: string
  agentType: string
  agentName: string
  evolutionStage: number
  onTrainingComplete: (result: {
    result: string
    xpGained: number
    action: string
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    agent: any
    evolution: {
      levelUp: boolean
      evolved: boolean
      newStage?: number
      newLevel?: number
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      statsGain?: any
    }
  }) => void
}

const TRAINING_ACTIONS = [
  {
    id: 'train',
    label: 'TRAIN',
    icon: '⚔️',
    description: 'General training session',
    color: '#8bac0f',
  },
  {
    id: 'feed_data',
    label: 'FEED DATA',
    icon: '📊',
    description: 'Teach new knowledge',
    color: '#0088ff',
  },
  {
    id: 'test_skill',
    label: 'TEST SKILL',
    icon: '🧪',
    description: 'Random skill challenge',
    color: '#ffcc00',
  },
  {
    id: 'reflect',
    label: 'REFLECT',
    icon: '🔮',
    description: 'Deep self-reflection',
    color: '#9900ff',
  },
]

export default function TrainingPanel({
  agentId,
  agentType,
  agentName,
  evolutionStage,
  onTrainingComplete,
}: TrainingPanelProps) {
  const [activeAction, setActiveAction] = useState<string | null>(null)
  const [feedDataInput, setFeedDataInput] = useState('')
  const [result, setResult] = useState<{
    text: string
    xp: number
    action: string
  } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const typeConfig = AGENT_TYPES[agentType as AgentType]

  const runTraining = async (action: string) => {
    if (action === 'feed_data' && !feedDataInput.trim()) return

    setActiveAction(action)
    setResult(null)
    setError(null)
    playSound('train')

    try {
      const res = await fetch(`/api/agents/${agentId}/train`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          data: action === 'feed_data' ? feedDataInput.trim() : undefined,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Training failed')
      }

      setResult({ text: data.result, xp: data.xpGained, action })

      if (action === 'feed_data') setFeedDataInput('')

      onTrainingComplete(data)

      if (data.evolution?.levelUp || data.evolution?.evolved) {
        playSound(data.evolution.evolved ? 'evolve' : 'levelUp')
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Training failed'
      setError(msg)
      playSound('error')
    } finally {
      setActiveAction(null)
    }
  }

  return (
    <div className="pixel-panel flex flex-col space-y-2">
      {/* Header */}
      <div
        className="flex items-center justify-between p-2 border-b-2"
        style={{ borderBottomColor: typeConfig.color }}
      >
        <span className="text-pixel-xs text-gb-lightest">TRAINING LAB</span>
        <span className="text-pixel-xs" style={{ color: typeConfig.color }}>
          {typeConfig.emoji} {agentName}
        </span>
      </div>

      <div className="p-2 space-y-3">
        {/* Action buttons */}
        <div className="grid grid-cols-2 gap-2">
          {TRAINING_ACTIONS.map((action) => (
            <button
              key={action.id}
              onClick={() =>
                action.id !== 'feed_data' && runTraining(action.id)
              }
              disabled={!!activeAction}
              className="border-2 p-2 text-left transition-all hover:opacity-90 active:translate-y-0.5 disabled:opacity-40 disabled:cursor-not-allowed"
              style={{
                borderColor:
                  activeAction === action.id ? action.color : '#306230',
                backgroundColor:
                  activeAction === action.id
                    ? `${action.color}22`
                    : 'transparent',
              }}
            >
              <div className="flex items-center gap-1 mb-1">
                <span style={{ fontSize: '12px' }}>{action.icon}</span>
                <span
                  className="text-pixel-xs"
                  style={{ color: action.color, fontSize: '8px' }}
                >
                  {action.label}
                </span>
              </div>
              <p className="text-gb-dark" style={{ fontSize: '7px' }}>
                {action.description}
              </p>
              {activeAction === action.id && (
                <span className="text-pixel-xs animate-blink" style={{ color: action.color, fontSize: '7px' }}>
                  RUNNING...
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Feed data input */}
        <div className="space-y-1">
          <div className="text-pixel-xs text-gb-light">FEED DATA INPUT:</div>
          <div className="flex gap-2">
            <input
              type="text"
              value={feedDataInput}
              onChange={(e) => setFeedDataInput(e.target.value)}
              onKeyDown={(e) =>
                e.key === 'Enter' && runTraining('feed_data')
              }
              placeholder="ENTER KNOWLEDGE TO TEACH..."
              disabled={!!activeAction}
              className="
                flex-1 px-2 py-1 bg-gb-darkest border-2 border-gb-dark
                text-gb-lightest outline-none focus:border-gb-light
                disabled:opacity-40
              "
              style={{
                fontSize: '9px',
                fontFamily: '"Press Start 2P", cursive',
              }}
            />
            <PixelButton
              onClick={() => runTraining('feed_data')}
              disabled={!feedDataInput.trim() || !!activeAction}
              loading={activeAction === 'feed_data'}
              variant="secondary"
              size="sm"
            >
              📊
            </PixelButton>
          </div>
        </div>

        {/* Result display */}
        {result && (
          <div className="border-2 border-gb-dark p-2 space-y-1 animate-slide-up">
            <div className="flex justify-between items-center">
              <span className="text-pixel-xs text-gb-light">
                TRAINING RESULT:
              </span>
              <span className="text-pixel-xs text-gb-white">
                +{result.xp} XP
              </span>
            </div>
            <p
              className="text-gb-lightest leading-relaxed"
              style={{ fontSize: '8px', lineHeight: '1.7' }}
            >
              {result.text}
            </p>
          </div>
        )}

        {/* Error display */}
        {error && (
          <div className="border-2 border-red-600 p-2 animate-slide-up">
            <span className="text-red-400" style={{ fontSize: '9px' }}>
              ⚠ {error}
            </span>
          </div>
        )}

        {/* Stage capabilities hint */}
        {evolutionStage < 3 && (
          <div className="border border-gb-dark p-2">
            <p className="text-gb-dark" style={{ fontSize: '7px' }}>
              ◇ TRAIN MORE TO UNLOCK STAGE {evolutionStage + 1} ABILITIES
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
