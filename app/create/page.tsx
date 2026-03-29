'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import AgentAvatar from '@/components/AgentAvatar'
import PixelButton from '@/components/PixelButton'
import { AGENT_TYPES, AgentType } from '@/lib/personality'
import { playSound } from '@/lib/sound'

const AGENT_TYPE_LIST: AgentType[] = ['ember', 'aqua', 'flora', 'volt', 'psy']

export default function CreatePage() {
  const router = useRouter()
  const [selectedType, setSelectedType] = useState<AgentType | null>(null)
  const [name, setName] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [step, setStep] = useState<'choose' | 'name'>('choose')

  const handleTypeSelect = (type: AgentType) => {
    playSound('select')
    setSelectedType(type)
  }

  const handleTypeConfirm = () => {
    if (!selectedType) return
    playSound('confirm')
    setStep('name')
  }

  const handleCreate = async () => {
    if (!selectedType || !name.trim()) return

    setIsCreating(true)
    setError(null)
    playSound('confirm')

    try {
      const res = await fetch('/api/agents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), agentType: selectedType }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to create agent')
      }

      playSound('evolve')
      router.push(`/agent/${data.id}`)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Creation failed'
      setError(msg)
      playSound('error')
    } finally {
      setIsCreating(false)
    }
  }

  const selectedConfig = selectedType ? AGENT_TYPES[selectedType] : null

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b-4 border-gb-light px-4 py-4 text-center screen-glow">
        <button
          onClick={() => {
            playSound('select')
            router.push('/')
          }}
          className="text-pixel-xs text-gb-light hover:text-gb-lightest mr-4 float-left"
        >
          ◀ BACK
        </button>
        <h1 className="text-pixel-base text-gb-lightest">
          CHOOSE YOUR CREATURE
        </h1>
      </header>

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        {step === 'choose' && (
          <div className="space-y-6">
            <div className="text-center">
              <p className="text-pixel-xs text-gb-light">
                SELECT YOUR STARTER AI COMPANION
              </p>
              <p className="text-pixel-xs text-gb-dark mt-1">
                EACH TYPE HAS UNIQUE PERSONALITY + STRENGTHS
              </p>
            </div>

            {/* Type selection grid */}
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              {AGENT_TYPE_LIST.map((type) => {
                const config = AGENT_TYPES[type]
                const isSelected = selectedType === type

                return (
                  <div
                    key={type}
                    onClick={() => handleTypeSelect(type)}
                    className="pixel-panel p-3 cursor-pointer transition-all duration-100 hover:scale-105"
                    style={{
                      borderColor: isSelected ? config.color : '#306230',
                      boxShadow: isSelected
                        ? `0 0 16px ${config.color}66, 4px 4px 0 0 ${config.color}44`
                        : '3px 3px 0 0 #306230',
                      backgroundColor: isSelected
                        ? `${config.color}11`
                        : 'var(--gb-darkest)',
                    }}
                  >
                    {/* Avatar */}
                    <div className="flex justify-center mb-3">
                      <AgentAvatar
                        agentType={type}
                        evolutionStage={1}
                        size={80}
                        isAnimated={isSelected}
                      />
                    </div>

                    {/* Type name */}
                    <div className="text-center space-y-1">
                      <div
                        className="text-pixel-sm"
                        style={{ color: config.color }}
                      >
                        {config.emoji} {config.name}
                      </div>

                      {/* Base stats preview */}
                      <div className="space-y-0.5 mt-2">
                        {[
                          { label: 'INT', val: config.baseStats.intelligence },
                          { label: 'CRE', val: config.baseStats.creativity },
                          { label: 'LOY', val: config.baseStats.loyalty },
                          { label: 'ENE', val: config.baseStats.energy },
                        ].map(({ label, val }) => (
                          <div
                            key={label}
                            className="flex items-center justify-between gap-1"
                          >
                            <span
                              className="text-gb-dark"
                              style={{ fontSize: '6px' }}
                            >
                              {label}
                            </span>
                            <div className="flex-1 h-1.5 bg-gb-dark">
                              <div
                                className="h-full"
                                style={{
                                  width: `${val}%`,
                                  backgroundColor: config.color,
                                }}
                              />
                            </div>
                            <span
                              className="text-gb-dark"
                              style={{ fontSize: '6px' }}
                            >
                              {val}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {isSelected && (
                      <div className="text-center mt-2">
                        <span
                          className="animate-blink"
                          style={{ color: config.color, fontSize: '8px' }}
                        >
                          ▶ SELECTED
                        </span>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>

            {/* Description panel */}
            {selectedConfig && (
              <div
                className="pixel-panel p-4 animate-slide-up"
                style={{ borderColor: selectedConfig.color }}
              >
                <div className="flex gap-4">
                  <AgentAvatar
                    agentType={selectedType!}
                    evolutionStage={1}
                    size={96}
                    isAnimated
                  />
                  <div className="flex-1 space-y-2">
                    <div
                      className="text-pixel-sm"
                      style={{ color: selectedConfig.color }}
                    >
                      {selectedConfig.emoji} {selectedConfig.name} TYPE
                    </div>
                    <p
                      className="text-gb-light leading-relaxed"
                      style={{ fontSize: '9px', lineHeight: '1.8' }}
                    >
                      {selectedConfig.flavorText}
                    </p>
                    <div className="space-y-0.5">
                      <div className="text-gb-dark" style={{ fontSize: '8px' }}>
                        EVOLUTION PATH:
                      </div>
                      <div
                        className="flex items-center gap-1 flex-wrap"
                        style={{ fontSize: '8px' }}
                      >
                        {selectedConfig.evolutionNames.map((name, i) => (
                          <React.Fragment key={name}>
                            <span
                              style={{
                                color:
                                  i === 0
                                    ? '#8bac0f'
                                    : i === 1
                                      ? '#ffcc00'
                                      : '#9900ff',
                              }}
                            >
                              {name}
                            </span>
                            {i < 2 && (
                              <span className="text-gb-dark">▶</span>
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-center">
              <PixelButton
                onClick={handleTypeConfirm}
                disabled={!selectedType}
                variant="primary"
                size="lg"
              >
                ▶ CHOOSE THIS CREATURE
              </PixelButton>
            </div>
          </div>
        )}

        {step === 'name' && selectedConfig && selectedType && (
          <div className="max-w-md mx-auto space-y-6">
            <div className="text-center">
              <p className="text-pixel-xs text-gb-light">
                NAME YOUR COMPANION
              </p>
            </div>

            {/* Large avatar preview */}
            <div className="flex justify-center">
              <AgentAvatar
                agentType={selectedType}
                evolutionStage={1}
                size={160}
                isAnimated
              />
            </div>

            <div
              className="pixel-panel p-4 text-center"
              style={{ borderColor: selectedConfig.color }}
            >
              <div
                className="text-pixel-sm mb-1"
                style={{ color: selectedConfig.color }}
              >
                {selectedConfig.emoji} {selectedConfig.name} TYPE
              </div>
              <div className="text-pixel-xs text-gb-dark">
                {selectedConfig.evolutionNames[0]} → {selectedConfig.evolutionNames[1]} → {selectedConfig.evolutionNames[2]}
              </div>
            </div>

            {/* Name input */}
            <div className="pixel-panel p-4 space-y-3">
              <label className="text-pixel-xs text-gb-lightest block">
                WHAT WILL YOU CALL IT?
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gb-light text-pixel-xs">
                  ▶
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value.slice(0, 16))}
                  onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
                  placeholder="ENTER NAME..."
                  maxLength={16}
                  autoFocus
                  className="
                    w-full pl-8 pr-3 py-3 bg-gb-darkest border-2 border-gb-dark
                    text-gb-lightest text-pixel-sm outline-none
                    focus:border-gb-lightest transition-colors
                    placeholder-gb-dark uppercase
                  "
                  style={{ fontFamily: '"Press Start 2P", cursive' }}
                />
              </div>
              <div className="flex justify-between">
                <span className="text-gb-dark" style={{ fontSize: '8px' }}>
                  MAX 16 CHARACTERS
                </span>
                <span className="text-gb-dark" style={{ fontSize: '8px' }}>
                  {name.length}/16
                </span>
              </div>
            </div>

            {error && (
              <div className="border-2 border-red-600 p-3 text-center animate-slide-up">
                <span className="text-red-400" style={{ fontSize: '9px' }}>
                  ⚠ {error}
                </span>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex gap-3 justify-center">
              <PixelButton
                onClick={() => {
                  playSound('select')
                  setStep('choose')
                  setError(null)
                }}
                variant="secondary"
                size="md"
              >
                ◀ BACK
              </PixelButton>
              <PixelButton
                onClick={handleCreate}
                disabled={!name.trim()}
                loading={isCreating}
                variant="primary"
                size="lg"
              >
                ✓ CONFIRM
              </PixelButton>
            </div>

            <div className="text-center text-pixel-xs text-gb-dark animate-blink">
              PRESS ENTER TO CONFIRM
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
