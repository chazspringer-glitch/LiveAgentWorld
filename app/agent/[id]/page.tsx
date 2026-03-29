'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { useRouter, useParams } from 'next/navigation'
import AgentAvatar from '@/components/AgentAvatar'
import StatsPanel from '@/components/StatsPanel'
import EvolutionBar from '@/components/EvolutionBar'
import MemoryLog from '@/components/MemoryLog'
import ChatInterface from '@/components/ChatInterface'
import TrainingPanel from '@/components/TrainingPanel'
import LevelUpAnimation from '@/components/LevelUpAnimation'
import PixelButton from '@/components/PixelButton'
import { AGENT_TYPES, AgentType } from '@/lib/personality'
import { playSound } from '@/lib/sound'

interface AgentData {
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
  personality: string
  totalChats: number
  totalTrainings: number
  createdAt: string
  memories: Array<{
    id: string
    content: string
    memoryType: string
    importance: number
    createdAt: string
  }>
  messages: Array<{
    id: string
    role: string
    content: string
    createdAt: string
  }>
}

interface EvolutionEvent {
  levelUp: boolean
  evolved: boolean
  newStage?: number
  newLevel?: number
  statsGain?: {
    intelligence: number
    creativity: number
    loyalty: number
    energy: number
  }
}

export default function AgentDashboard() {
  const router = useRouter()
  const params = useParams()
  const agentId = params.id as string

  const [agent, setAgent] = useState<AgentData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [evolutionEvent, setEvolutionEvent] = useState<EvolutionEvent | null>(null)
  const [showEvolution, setShowEvolution] = useState(false)
  const [activeTab, setActiveTab] = useState<'chat' | 'train' | 'memory'>('chat')
  const [isEvolving, setIsEvolving] = useState(false)

  const fetchAgent = useCallback(async () => {
    try {
      const res = await fetch(`/api/agents/${agentId}`)
      if (!res.ok) {
        if (res.status === 404) {
          router.push('/')
          return
        }
        throw new Error('Failed to load agent')
      }
      const data = await res.json()
      setAgent(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load agent')
    } finally {
      setLoading(false)
    }
  }, [agentId, router])

  useEffect(() => {
    fetchAgent()
  }, [fetchAgent])

  const handleNewMessage = useCallback(
    (response: {
      response: string
      proactiveInsight: string | null
      agent: AgentData
      evolution: EvolutionEvent
    }) => {
      setAgent((prev) => {
        if (!prev) return prev
        return {
          ...prev,
          ...response.agent,
          memories: prev.memories,
          messages: [
            ...prev.messages,
            {
              id: `msg-${Date.now()}`,
              role: 'assistant',
              content: response.response,
              createdAt: new Date().toISOString(),
            },
          ],
        }
      })

      if (response.evolution.levelUp || response.evolution.evolved) {
        if (response.evolution.evolved) {
          setIsEvolving(true)
          setTimeout(() => setIsEvolving(false), 3000)
        }
        setEvolutionEvent(response.evolution)
        setShowEvolution(true)
      }
    },
    []
  )

  const handleTrainingComplete = useCallback(
    (result: {
      result: string
      xpGained: number
      action: string
      agent: AgentData
      evolution: EvolutionEvent
    }) => {
      setAgent((prev) => {
        if (!prev) return prev
        return {
          ...prev,
          ...result.agent,
          memories: prev.memories,
          messages: prev.messages,
        }
      })

      if (result.evolution.levelUp || result.evolution.evolved) {
        if (result.evolution.evolved) {
          setIsEvolving(true)
          setTimeout(() => setIsEvolving(false), 3000)
        }
        setEvolutionEvent(result.evolution)
        setShowEvolution(true)
      }

      // Refresh memories after training
      setTimeout(fetchAgent, 500)
    },
    [fetchAgent]
  )

  const handleDelete = async () => {
    setIsDeleting(true)
    try {
      await fetch(`/api/agents/${agentId}`, { method: 'DELETE' })
      playSound('select')
      router.push('/')
    } catch {
      setIsDeleting(false)
      setShowDeleteConfirm(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="text-pixel-xl text-gb-lightest animate-blink">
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
    )
  }

  if (error || !agent) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="pixel-panel p-8 text-center space-y-4">
          <div className="text-pixel-sm text-red-400">⚠ ERROR</div>
          <div className="text-pixel-xs text-gb-light">{error || 'Agent not found'}</div>
          <PixelButton onClick={() => router.push('/')} variant="primary">
            ◀ RETURN HOME
          </PixelButton>
        </div>
      </div>
    )
  }

  const typeConfig = AGENT_TYPES[agent.agentType as AgentType]
  const evolutionName = typeConfig.evolutionNames[agent.evolutionStage - 1]
  const stageColors = ['#8bac0f', '#ffcc00', '#9900ff']
  const stageColor = stageColors[agent.evolutionStage - 1]

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: 'var(--gb-darkest)' }}
    >
      {/* ── Level Up / Evolution Animation ───────────────────────── */}
      {showEvolution && evolutionEvent && (
        <LevelUpAnimation
          show={showEvolution}
          levelUp={evolutionEvent.levelUp}
          evolved={evolutionEvent.evolved}
          newLevel={evolutionEvent.newLevel}
          newStage={evolutionEvent.newStage}
          agentType={agent.agentType}
          agentName={agent.name}
          statsGain={evolutionEvent.statsGain}
          onComplete={() => {
            setShowEvolution(false)
            setEvolutionEvent(null)
            fetchAgent()
          }}
        />
      )}

      {/* ── Top Navigation Bar ───────────────────────────────────── */}
      <header
        className="border-b-4 px-3 py-2 flex items-center justify-between"
        style={{ borderBottomColor: typeConfig.color }}
      >
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              playSound('select')
              router.push('/')
            }}
            className="text-pixel-xs text-gb-light hover:text-gb-lightest transition-colors"
          >
            ◀ LAB
          </button>
          <div className="border-l-2 border-gb-dark pl-3">
            <span className="text-pixel-xs text-gb-lightest">{agent.name}</span>
            <span className="text-pixel-xs text-gb-dark mx-1">/</span>
            <span
              className="text-pixel-xs"
              style={{ color: typeConfig.color }}
            >
              {evolutionName}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-pixel-xs text-gb-light hidden sm:block">
            LVL {agent.level} ·{' '}
            <span style={{ color: stageColor }}>STAGE {agent.evolutionStage}</span>
          </div>
          <div
            className="w-2 h-2 rounded-full animate-pulse"
            style={{ backgroundColor: typeConfig.color }}
            title="ONLINE"
          />
        </div>
      </header>

      {/* ── Main Dashboard ───────────────────────────────────────── */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-[260px_1fr_280px] gap-3 p-3 max-w-7xl mx-auto w-full">

        {/* ── LEFT PANEL: Avatar + Stats + Evo ─────────────────── */}
        <aside className="flex flex-col gap-3">
          {/* Avatar card */}
          <div
            className="pixel-panel p-4 text-center space-y-3"
            style={{ borderColor: typeConfig.color }}
          >
            <div className="flex justify-center">
              <AgentAvatar
                agentType={agent.agentType as AgentType}
                evolutionStage={agent.evolutionStage}
                size={140}
                isAnimated
                isEvolving={isEvolving}
              />
            </div>
            <div>
              <div
                className="text-pixel-sm"
                style={{ color: typeConfig.color }}
              >
                {agent.name}
              </div>
              <div className="text-pixel-xs text-gb-light">{evolutionName}</div>
              <div className="text-pixel-xs text-gb-dark mt-1">
                {typeConfig.emoji} {typeConfig.name} TYPE
              </div>
            </div>
          </div>

          {/* Stats */}
          <StatsPanel
            stats={{
              intelligence: agent.intelligence,
              creativity: agent.creativity,
              loyalty: agent.loyalty,
              energy: agent.energy,
            }}
            agentType={agent.agentType}
            evolutionStage={agent.evolutionStage}
            level={agent.level}
            totalChats={agent.totalChats}
            totalTrainings={agent.totalTrainings}
          />

          {/* Evolution bar */}
          <EvolutionBar
            experience={agent.experience}
            evolutionStage={agent.evolutionStage}
            agentType={agent.agentType}
            level={agent.level}
          />

          {/* Delete agent */}
          <div className="border-t-2 border-gb-dark pt-2">
            {showDeleteConfirm ? (
              <div className="pixel-panel p-2 space-y-2 border-red-700">
                <p className="text-pixel-xs text-red-400 text-center">
                  DELETE {agent.name}?
                </p>
                <div className="flex gap-2">
                  <PixelButton
                    onClick={handleDelete}
                    loading={isDeleting}
                    variant="danger"
                    size="sm"
                    className="flex-1"
                  >
                    YES
                  </PixelButton>
                  <PixelButton
                    onClick={() => setShowDeleteConfirm(false)}
                    variant="secondary"
                    size="sm"
                    className="flex-1"
                  >
                    NO
                  </PixelButton>
                </div>
              </div>
            ) : (
              <PixelButton
                onClick={() => setShowDeleteConfirm(true)}
                variant="danger"
                size="sm"
                className="w-full"
              >
                🗑 RELEASE CREATURE
              </PixelButton>
            )}
          </div>
        </aside>

        {/* ── CENTER: Tabs (Chat / Train / Memory) ─────────────── */}
        <section className="flex flex-col gap-3 min-h-0">
          {/* Tab nav */}
          <div className="flex border-2 border-gb-dark">
            {(['chat', 'train', 'memory'] as const).map((tab) => {
              const tabLabels = { chat: '💬 CHAT', train: '⚔️ TRAIN', memory: '🧠 MEMORY' }
              const isActive = activeTab === tab
              return (
                <button
                  key={tab}
                  onClick={() => {
                    playSound('select')
                    setActiveTab(tab)
                  }}
                  className="flex-1 px-2 py-2 transition-all text-pixel-xs"
                  style={{
                    backgroundColor: isActive
                      ? typeConfig.color + '22'
                      : 'transparent',
                    color: isActive ? typeConfig.color : '#306230',
                    borderBottom: isActive
                      ? `2px solid ${typeConfig.color}`
                      : '2px solid transparent',
                  }}
                >
                  {tabLabels[tab]}
                </button>
              )
            })}
          </div>

          {/* Tab content */}
          <div className="flex-1 min-h-0" style={{ minHeight: '500px' }}>
            {activeTab === 'chat' && (
              <ChatInterface
                agentId={agent.id}
                agentName={agent.name}
                agentType={agent.agentType}
                evolutionStage={agent.evolutionStage}
                messages={agent.messages}
                onNewMessage={handleNewMessage}
              />
            )}

            {activeTab === 'train' && (
              <TrainingPanel
                agentId={agent.id}
                agentType={agent.agentType}
                agentName={agent.name}
                evolutionStage={agent.evolutionStage}
                onTrainingComplete={handleTrainingComplete}
              />
            )}

            {activeTab === 'memory' && (
              <MemoryLog memories={agent.memories} />
            )}
          </div>
        </section>

        {/* ── RIGHT PANEL: Info + Quick Actions ────────────────── */}
        <aside className="flex flex-col gap-3">
          {/* Agent profile */}
          <div className="pixel-panel p-3 space-y-2">
            <div className="text-pixel-xs text-gb-lightest border-b border-gb-dark pb-1 mb-2">
              PROFILE
            </div>
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-pixel-xs text-gb-dark">TYPE</span>
                <span
                  className="text-pixel-xs"
                  style={{ color: typeConfig.color }}
                >
                  {typeConfig.emoji} {typeConfig.name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-pixel-xs text-gb-dark">STAGE</span>
                <span className="text-pixel-xs" style={{ color: stageColor }}>
                  {agent.evolutionStage}/3
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-pixel-xs text-gb-dark">LEVEL</span>
                <span className="text-pixel-xs text-gb-white">
                  {agent.level}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-pixel-xs text-gb-dark">TOTAL XP</span>
                <span className="text-pixel-xs text-gb-white">
                  {agent.experience}
                </span>
              </div>
            </div>
          </div>

          {/* Personality traits */}
          <div className="pixel-panel p-3 space-y-2">
            <div className="text-pixel-xs text-gb-lightest border-b border-gb-dark pb-1 mb-2">
              PERSONALITY
            </div>
            {agent.personality &&
              Object.entries(JSON.parse(agent.personality) as Record<string, number>).map(
                ([trait, value]) => (
                  <div key={trait} className="space-y-0.5">
                    <div className="flex justify-between">
                      <span className="text-pixel-xs text-gb-light capitalize">
                        {trait.slice(0, 3).toUpperCase()}
                      </span>
                      <span className="text-pixel-xs text-gb-white">{value}</span>
                    </div>
                    <div className="h-2 border border-gb-dark">
                      <div
                        className="h-full transition-all duration-700"
                        style={{
                          width: `${value}%`,
                          backgroundColor: value > 70
                            ? typeConfig.color
                            : value > 40
                              ? '#8bac0f'
                              : '#306230',
                        }}
                      />
                    </div>
                  </div>
                )
              )}
          </div>

          {/* Quick actions */}
          <div className="pixel-panel p-3 space-y-2">
            <div className="text-pixel-xs text-gb-lightest border-b border-gb-dark pb-1 mb-2">
              QUICK ACTIONS
            </div>
            <PixelButton
              onClick={() => setActiveTab('chat')}
              variant={activeTab === 'chat' ? 'primary' : 'secondary'}
              size="sm"
              className="w-full"
            >
              💬 OPEN CHAT
            </PixelButton>
            <PixelButton
              onClick={() => setActiveTab('train')}
              variant={activeTab === 'train' ? 'primary' : 'secondary'}
              size="sm"
              className="w-full"
            >
              ⚔️ TRAIN NOW
            </PixelButton>
            <PixelButton
              onClick={() => setActiveTab('memory')}
              variant={activeTab === 'memory' ? 'primary' : 'secondary'}
              size="sm"
              className="w-full"
            >
              🧠 VIEW MEMORIES
            </PixelButton>
          </div>

          {/* Stage capabilities info */}
          <div
            className="pixel-panel p-3 space-y-2"
            style={{ borderColor: stageColor }}
          >
            <div
              className="text-pixel-xs border-b pb-1 mb-2"
              style={{ color: stageColor, borderBottomColor: stageColor }}
            >
              ◆ STAGE {agent.evolutionStage} ABILITIES
            </div>
            <div className="space-y-1">
              {getStageAbilities(agent.evolutionStage).map((ability, i) => (
                <div key={i} className="flex gap-1 items-start">
                  <span style={{ color: stageColor, fontSize: '8px' }}>▸</span>
                  <span className="text-gb-light" style={{ fontSize: '8px', lineHeight: '1.6' }}>
                    {ability}
                  </span>
                </div>
              ))}
            </div>
            {agent.evolutionStage < 3 && (
              <div className="border-t border-gb-dark pt-1">
                <span className="text-gb-dark" style={{ fontSize: '7px' }}>
                  KEEP TRAINING TO REACH STAGE {agent.evolutionStage + 1}
                </span>
              </div>
            )}
          </div>
        </aside>
      </main>
    </div>
  )
}

function getStageAbilities(stage: number): string[] {
  const abilities: Record<number, string[]> = {
    1: [
      'Direct Q&A',
      'Basic memory',
      'Single-turn context',
    ],
    2: [
      'Cross-session memory',
      'Adaptive style',
      'Deep analysis',
      'Topic connections',
    ],
    3: [
      'Proactive insights',
      'Domain synthesis',
      'Self-reflection',
      'Autonomous thoughts',
      'Pattern prediction',
    ],
  }
  return abilities[stage] || abilities[1]
}
