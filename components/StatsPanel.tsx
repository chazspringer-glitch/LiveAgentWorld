'use client'

import React, { useEffect, useState } from 'react'

interface Stats {
  intelligence: number
  creativity: number
  loyalty: number
  energy: number
}

interface StatsPanelProps {
  stats: Stats
  agentType: string
  evolutionStage: number
  level: number
  totalChats: number
  totalTrainings: number
}

const STAT_CONFIG = [
  { key: 'intelligence' as const, label: 'INT', icon: '🧠', color: '#0088ff' },
  { key: 'creativity'   as const, label: 'CRE', icon: '✨', color: '#ff4500' },
  { key: 'loyalty'      as const, label: 'LOY', icon: '💛', color: '#ffcc00' },
  { key: 'energy'       as const, label: 'ENE', icon: '⚡', color: '#00aa44' },
]

function StatBar({
  value,
  color,
  animated = true,
}: {
  value: number
  color: string
  animated?: boolean
}) {
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const timer = setTimeout(() => setWidth(value), 100)
    return () => clearTimeout(timer)
  }, [value])

  const segments = 20
  const filledSegments = Math.round((width / 100) * segments)

  return (
    <div className="flex gap-px">
      {Array.from({ length: segments }).map((_, i) => (
        <div
          key={i}
          className="h-3 flex-1 border border-gb-dark transition-all duration-75"
          style={{
            backgroundColor: i < filledSegments ? color : 'transparent',
            transitionDelay: animated ? `${i * 20}ms` : '0ms',
          }}
        />
      ))}
    </div>
  )
}

export default function StatsPanel({
  stats,
  agentType,
  evolutionStage,
  level,
  totalChats,
  totalTrainings,
}: StatsPanelProps) {
  const stageLabels = ['BASIC', 'ADAPTIVE', 'AUTONOMOUS']
  const stageColors = ['#8bac0f', '#ffcc00', '#ff4500']

  return (
    <div className="pixel-panel p-3 space-y-3">
      {/* Level + Stage badge */}
      <div className="flex items-center justify-between mb-2">
        <div className="text-pixel-xs text-gb-lightest">
          LVL <span className="text-gb-white">{level}</span>
        </div>
        <div
          className="text-pixel-xs px-2 py-1 border-2"
          style={{
            color: stageColors[evolutionStage - 1],
            borderColor: stageColors[evolutionStage - 1],
          }}
        >
          STAGE {evolutionStage}
        </div>
      </div>

      {/* Stats */}
      <div className="space-y-2">
        {STAT_CONFIG.map(({ key, label, icon, color }) => (
          <div key={key} className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-pixel-xs text-gb-light">
                {icon} {label}
              </span>
              <span className="text-pixel-xs text-gb-white">{stats[key]}</span>
            </div>
            <StatBar value={stats[key]} color={color} />
          </div>
        ))}
      </div>

      {/* Divider */}
      <div className="border-t-2 border-gb-dark pt-2">
        <div className="grid grid-cols-2 gap-2">
          <div className="text-center">
            <div className="text-pixel-xs text-gb-light">CHATS</div>
            <div className="text-pixel-sm text-gb-white">{totalChats}</div>
          </div>
          <div className="text-center">
            <div className="text-pixel-xs text-gb-light">TRAINS</div>
            <div className="text-pixel-sm text-gb-white">{totalTrainings}</div>
          </div>
        </div>
      </div>

      {/* Evolution stage description */}
      <div className="border-t-2 border-gb-dark pt-2">
        <div
          className="text-pixel-xs text-center"
          style={{ color: stageColors[evolutionStage - 1] }}
        >
          ◆ {stageLabels[evolutionStage - 1]} AI ◆
        </div>
      </div>
    </div>
  )
}
