'use client'

import React, { useEffect, useState } from 'react'
import { getEvolutionProgress, EVOLUTION_CONFIG } from '@/lib/evolution'
import { AGENT_TYPES, AgentType } from '@/lib/personality'

interface EvolutionBarProps {
  experience: number
  evolutionStage: number
  agentType: string
  level: number
}

export default function EvolutionBar({
  experience,
  evolutionStage,
  agentType,
  level,
}: EvolutionBarProps) {
  const [animatedPct, setAnimatedPct] = useState(0)
  const typeConfig = AGENT_TYPES[agentType as AgentType]
  const progress = getEvolutionProgress(experience, evolutionStage)
  const evolutionName = typeConfig.evolutionNames[evolutionStage - 1]
  const nextName =
    evolutionStage < 3 ? typeConfig.evolutionNames[evolutionStage] : null

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedPct(progress.percentage), 200)
    return () => clearTimeout(timer)
  }, [progress.percentage])

  const stageColors = ['#8bac0f', '#ffcc00', '#9900ff']
  const barColor = stageColors[evolutionStage - 1]

  return (
    <div className="pixel-panel p-3 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-pixel-xs text-gb-light">EVOLUTION</span>
        <span className="text-pixel-xs" style={{ color: barColor }}>
          {progress.percentage}%
        </span>
      </div>

      {/* Stage indicators */}
      <div className="flex items-center gap-1 mb-1">
        {[1, 2, 3].map((stage) => (
          <div key={stage} className="flex items-center gap-1">
            <div
              className="text-pixel-xs px-1 py-0.5 border"
              style={{
                borderColor: stage <= evolutionStage ? barColor : '#306230',
                color: stage <= evolutionStage ? barColor : '#306230',
                backgroundColor:
                  stage === evolutionStage ? `${barColor}22` : 'transparent',
              }}
            >
              {stage}
            </div>
            {stage < 3 && (
              <div
                className="text-pixel-xs"
                style={{ color: stage < evolutionStage ? barColor : '#306230' }}
              >
                ▶
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Progress bar */}
      <div
        className="relative w-full border-2 overflow-hidden"
        style={{ borderColor: barColor, height: '12px' }}
      >
        <div
          className="h-full transition-all duration-700 ease-out"
          style={{
            width: `${animatedPct}%`,
            backgroundColor: barColor,
            boxShadow: `0 0 8px ${barColor}`,
          }}
        />
        {/* Segment lines */}
        {Array.from({ length: 9 }).map((_, i) => (
          <div
            key={i}
            className="absolute top-0 bottom-0 w-px"
            style={{
              left: `${(i + 1) * 10}%`,
              backgroundColor: '#0f380f',
              opacity: 0.6,
            }}
          />
        ))}
      </div>

      {/* XP info */}
      <div className="flex justify-between items-center">
        <span className="text-pixel-xs text-gb-light">
          XP: {experience}
        </span>
        {evolutionStage < 3 ? (
          <span className="text-pixel-xs text-gb-light">
            NEED:{' '}
            {evolutionStage === 1
              ? EVOLUTION_CONFIG.stage2XpThreshold
              : EVOLUTION_CONFIG.stage3XpThreshold}
          </span>
        ) : (
          <span className="text-pixel-xs" style={{ color: barColor }}>
            MAX STAGE
          </span>
        )}
      </div>

      {/* Current/Next form name */}
      <div className="flex justify-between border-t-2 border-gb-dark pt-2">
        <div>
          <div className="text-pixel-xs text-gb-light">FORM</div>
          <div className="text-pixel-xs" style={{ color: barColor }}>
            {evolutionName}
          </div>
        </div>
        {nextName && (
          <div className="text-right">
            <div className="text-pixel-xs text-gb-light">NEXT</div>
            <div className="text-pixel-xs text-gb-dark">{nextName}</div>
          </div>
        )}
      </div>
    </div>
  )
}
