'use client'

import React from 'react'
import { useRouter } from 'next/navigation'
import AgentAvatar from './AgentAvatar'
import { AGENT_TYPES, AgentType } from '@/lib/personality'
import { playSound } from '@/lib/sound'
import { getEvolutionProgress } from '@/lib/evolution'

interface AgentCardProps {
  agent: {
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
}

export default function AgentCard({ agent }: AgentCardProps) {
  const router = useRouter()
  const typeConfig = AGENT_TYPES[agent.agentType as AgentType]
  const evolutionName = typeConfig.evolutionNames[agent.evolutionStage - 1]
  const progress = getEvolutionProgress(agent.experience, agent.evolutionStage)
  const stageColors = ['#8bac0f', '#ffcc00', '#9900ff']
  const stageColor = stageColors[agent.evolutionStage - 1]

  const handleSelect = () => {
    playSound('confirm')
    router.push(`/agent/${agent.id}`)
  }

  return (
    <div
      onClick={handleSelect}
      className="
        pixel-panel p-4 cursor-pointer transition-all duration-150
        hover:scale-105 hover:z-10 group
      "
      style={{
        boxShadow: `4px 4px 0 0 ${typeConfig.color}44`,
        borderColor: typeConfig.color,
      }}
    >
      {/* Avatar + type badge */}
      <div className="flex items-start justify-between mb-3">
        <AgentAvatar
          agentType={agent.agentType as AgentType}
          evolutionStage={agent.evolutionStage}
          size={72}
          isAnimated={false}
          className="group-hover:animate-idle-bounce"
        />
        <div className="text-right space-y-1">
          <div
            className="text-pixel-xs px-1 py-0.5 border"
            style={{ color: typeConfig.color, borderColor: typeConfig.color }}
          >
            {typeConfig.emoji} {typeConfig.name}
          </div>
          <div
            className="text-pixel-xs px-1 py-0.5 border"
            style={{ color: stageColor, borderColor: stageColor }}
          >
            STAGE {agent.evolutionStage}
          </div>
        </div>
      </div>

      {/* Name + level */}
      <div className="mb-2">
        <div className="text-pixel-sm text-gb-white">{agent.name}</div>
        <div className="text-pixel-xs text-gb-light">{evolutionName}</div>
        <div className="text-pixel-xs text-gb-dark mt-1">LVL {agent.level}</div>
      </div>

      {/* Mini stat bars */}
      <div className="space-y-1 mb-3">
        {[
          { label: 'INT', value: agent.intelligence, color: '#0088ff' },
          { label: 'CRE', value: agent.creativity, color: '#ff4500' },
          { label: 'ENE', value: agent.energy, color: '#00aa44' },
        ].map(({ label, value, color }) => (
          <div key={label} className="flex items-center gap-2">
            <span
              className="text-gb-light w-6"
              style={{ fontSize: '7px' }}
            >
              {label}
            </span>
            <div className="flex-1 h-2 border border-gb-dark bg-gb-darkest">
              <div
                className="h-full"
                style={{ width: `${value}%`, backgroundColor: color }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Evolution progress */}
      <div className="mb-3">
        <div className="flex justify-between mb-1">
          <span className="text-gb-dark" style={{ fontSize: '7px' }}>
            EVO
          </span>
          <span style={{ color: stageColor, fontSize: '7px' }}>
            {progress.percentage}%
          </span>
        </div>
        <div
          className="w-full border overflow-hidden"
          style={{ borderColor: stageColor, height: '6px' }}
        >
          <div
            className="h-full"
            style={{
              width: `${progress.percentage}%`,
              backgroundColor: stageColor,
            }}
          />
        </div>
      </div>

      {/* Footer stats */}
      <div className="border-t border-gb-dark pt-2 flex justify-between">
        <span className="text-gb-dark" style={{ fontSize: '7px' }}>
          💬 {agent.totalChats}
        </span>
        <span className="text-gb-dark" style={{ fontSize: '7px' }}>
          ⚔️ {agent.totalTrainings}
        </span>
        <span className="text-gb-dark" style={{ fontSize: '7px' }}>
          XP {agent.experience}
        </span>
      </div>

      {/* Hover prompt */}
      <div className="text-center mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
        <span
          className="text-gb-lightest animate-blink"
          style={{ fontSize: '8px' }}
        >
          ▶ SELECT
        </span>
      </div>
    </div>
  )
}
