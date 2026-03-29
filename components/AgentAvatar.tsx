'use client'

import React, { useEffect, useState } from 'react'

type AgentType = 'ember' | 'aqua' | 'flora' | 'volt' | 'psy'

interface AgentAvatarProps {
  agentType: AgentType
  evolutionStage: number
  size?: number
  isAnimated?: boolean
  isEvolving?: boolean
  className?: string
}

const COLORS = {
  ember: { p: '#ff4500', s: '#ffcc00', d: '#6b1600', a: '#ff8c00', g: '#ff4500' },
  aqua:  { p: '#0088ff', s: '#66b2ff', d: '#003399', a: '#00ccff', g: '#0088ff' },
  flora: { p: '#00aa44', s: '#66ff44', d: '#005522', a: '#aaff88', g: '#00aa44' },
  volt:  { p: '#ffcc00', s: '#ffffff', d: '#aa8800', a: '#ffe066', g: '#ffcc00' },
  psy:   { p: '#9900ff', s: '#cc66ff', d: '#330066', a: '#ff66ff', g: '#9900ff' },
}

// Each sprite is a 16x16 grid of colored pixels
// Characters: P=primary, S=secondary, D=dark, A=accent, .=transparent, W=white, B=black
function renderSprite(
  grid: string[],
  colors: { p: string; s: string; d: string; a: string },
  scale = 4
): JSX.Element[] {
  const pixels: JSX.Element[] = []
  const colorMap: Record<string, string> = {
    P: colors.p,
    S: colors.s,
    D: colors.d,
    A: colors.a,
    W: '#f0f0f0',
    B: '#111111',
    E: '#1a1a2e',
  }

  grid.forEach((row, y) => {
    row.split('').forEach((char, x) => {
      if (char === '.') return
      const color = colorMap[char]
      if (!color) return
      pixels.push(
        <rect
          key={`${x}-${y}`}
          x={x * scale}
          y={y * scale}
          width={scale}
          height={scale}
          fill={color}
        />
      )
    })
  })

  return pixels
}

// ── EMBER SPRITE (flame creature) ────────────────────────────
const EMBER_STAGE1 = [
  '....SSSS........',
  '...SSSSSSSS.....',
  '..PPPSSSSPPP....',
  '.PPPPSSSSPPPPP..',
  '.PPPPDDDPPPPP...',
  'PPPPPDDDPPPPPPP.',
  'PPPPPEEPPPPPPP..',
  'PPPPPWWPPPPPPP..',
  'PPPPPEEPPPPPPP..',
  'PPPPPPPPPPPPP...',
  '.PPPPPPPPPPP....',
  '..PPPAAAPPP.....',
  '...PPPPPPP......',
  '....AAAAA.......',
  '.....SSS........',
  '................',
]

const EMBER_STAGE2 = [
  '...SSSSSSSS.....',
  '..SSSSSSSSSSS...',
  '.PPPSSSSSSSPPP..',
  'PPPPPSSSSSPPPPP.',
  'PPPPPDDDPPPPPPP.',
  'PPPPPDDDPPPPPPPP',
  'PPPPPEEEPPPPPPPP',
  'PPPPPWWWPPPPPPP.',
  'PPPPPEEEPPPPPPP.',
  'PPPPPPPPPPPPPP..',
  '.PPPPPPPPPPPP...',
  '..PPPAAAPPPP....',
  '..PPPPPPPPP.....',
  '..AAAAAAAAAA....',
  '...SSSSSSSSS....',
  '....SSSSSS......',
]

const EMBER_STAGE3 = [
  'SSSSSSSSSSSSSSSS',
  'SSSSSSSSSSSSSSSS',
  '.PPPPSSSSPPPPP..',
  'PPPPPSSSSSPPPPPP',
  'PPPPPDDDDPPPPPP.',
  'PPPPPDDDPPPPPPPP',
  'PPPPPEEEEPPPPPPP',
  'PPPPPWWWWPPPPPP.',
  'PPPPPEEEEPPPPPP.',
  'PPPPPPPPPPPPPP..',
  '.PPPPPPPPPPPPP..',
  'PPPPAAAAAAAPPP..',
  'PPPPPPPPPPPPP...',
  'PAAAAAAAAAAPA...',
  '.SSSSSSSSSSS....',
  '..SSSSSSSSSS....',
]

// ── AQUA SPRITE (water drop creature) ────────────────────────
const AQUA_STAGE1 = [
  '.....SSSS.......',
  '....SSSSSSSS....',
  '...PPSSSSPPP....',
  '..PPPSSSSPPP....',
  '.PPPPPPPPPPPP...',
  'PPPPPPPPPPPPPP..',
  'PPPPPEEPPPPPPP..',
  'PPPPPWWPPPPPPP..',
  'PPPPPEEPPPPPPP..',
  'PPPPPPPPPPPPPP..',
  '.PPPPPPPPPPPP...',
  '..PPPPPPPPPP....',
  '...PPPPPPPP.....',
  '....PPPPPP......',
  '.....AAAA.......',
  '......AA........',
]

const AQUA_STAGE2 = [
  '....SSSSSS......',
  '...SSSSSSSSSS...',
  '..PPSSSSSSPPP...',
  '.PPPPSSSSSPPPP..',
  'PPPPPPPPPPPPPP..',
  'PPPPPPPPPPPPPPPP',
  'PPPPPEEEPPPPPPPP',
  'PPPPPWWWPPPPPPP.',
  'PPPPPEEEPPPPPPP.',
  'PPPPPPPPPPPPPP..',
  '.PPPPPPPPPPPP...',
  '..PPPPPPPPPPP...',
  '...PPPPPPPPPP...',
  '....PPPPPPPP....',
  '....AAAAAA......',
  '.....AAAA.......',
]

const AQUA_STAGE3 = [
  '...SSSSSSSSSS...',
  '..SSSSSSSSSSSS..',
  '.PPSSSSSSSSPPP..',
  'PPPPSSSSSSPPPPP.',
  'PPPPPPPPPPPPPPPP',
  'PPPPPPPPPPPPPPPP',
  'PPPPPEEEEPPPPPPP',
  'PPPPPWWWWPPPPPP.',
  'PPPPPEEEEPPPPPP.',
  'PPPPPPPPPPPPPPPP',
  '.PPPPPPPPPPPPPP.',
  '..PPPPPPPPPPPP..',
  '..PPPPPPPPPPPP..',
  '...AAAAAAAAAA...',
  '....SSSSSSSS....',
  '.....SSSSSS.....',
]

// ── FLORA SPRITE (plant creature) ────────────────────────────
const FLORA_STAGE1 = [
  '....AAA.AA......',
  '...AAAAAAAAA....',
  '..PPAAAA.PPPP...',
  '..PPPPPPPPPPP...',
  '.PPPPPPPPPPPP...',
  'PPPPPPPPPPPPPP..',
  'PPPPPEEPPPPPPP..',
  'PPPPPWWPPPPPPP..',
  'PPPPPEEPPPPPPP..',
  'PPPPPPPPPPPPPP..',
  '.PPPPPPPPPPPD...',
  '..PPPPPPPPPD....',
  '...PPPDDDPP.....',
  '....DDDDDDD.....',
  '.....DDDDD......',
  '......DDD.......',
]

const FLORA_STAGE2 = [
  'A....AAA.AA....A',
  '.AAAAAAAAAAAAA..',
  '.PPAAAA.AAPPPP..',
  '.PPPPPPPPPPPP...',
  'PPPPPPPPPPPPPP..',
  'PPPPPPPPPPPPPPPP',
  'PPPPPEEEPPPPPPP.',
  'PPPPPWWWPPPPPPP.',
  'PPPPPEEEPP.PPPP.',
  'PPPPPPPPPP.PPPP.',
  '.PPPPPPPPPDPPPP.',
  '..PPPPPPPPD.....',
  '..PPPDDDPPP.....',
  '..DDDDDDDDD.....',
  '...DDDDDDD......',
  '....DDDDD.......',
]

const FLORA_STAGE3 = [
  'AA..AAAAA.AA..AA',
  'AAAAAAAAAAAAAAAA',
  '.PPAAAAAA.APPPP.',
  'PPPPPPPPPPPPPPPP',
  'PPPPPPPPPPPPPPPP',
  'PPPPPPPPPPPPPPPP',
  'PPPPPEEEEPPPPPPP',
  'PPPPPWWWWPPPPPP.',
  'PPPPPEEEEPPPPPP.',
  'PPPPPPPPPPPPPPPP',
  '.PPPPPPPPPPPPPD.',
  '..PPPPPPPPPPPD..',
  '..PPPDDDPPDDD...',
  '..DDDDDDDDDDD...',
  '...DDDDDDDDD....',
  '....DDDDDDD.....',
]

// ── VOLT SPRITE (lightning creature) ─────────────────────────
const VOLT_STAGE1 = [
  '........SSSS....',
  '.......SSSSS....',
  '......PPPPPP....',
  '....PPPPPPPP....',
  '...PPPPPPPPP....',
  '..PPPPPPPPPP....',
  '.PPPPEEPPPP.....',
  'PPPPPWWPPPPP....',
  'PPPPPEEPP.......',
  'PPPPAAAPPP......',
  '.PPPPPPPPP......',
  '..PPPPPPPP......',
  '....PPPPPP......',
  '.....PPPPP......',
  '......PPPP......',
  '.......SSS......',
]

const VOLT_STAGE2 = [
  '......SSSSS.....',
  '.....SSSSSS.....',
  '....PPPPPPP.....',
  '...PPPPPPPPPP...',
  '..PPPPPPPPPPP...',
  '.PPPPPPPPPPPP...',
  'PPPPPEEPPPPPP...',
  'PPPPPWWPPPPPPP..',
  'PPPPPEEPP.......',
  'PPPPAAAPPPP.....',
  '.PPPPPPPPPP.....',
  '..PPPPPPPPPP....',
  '....PPPPPPPP....',
  '.....PPPPPPP....',
  '......PPPPPP....',
  '.......SSSSS....',
]

const VOLT_STAGE3 = [
  'A....SSSSSS....A',
  '.A..SSSSSSS..A..',
  '....PPPPPPPP....',
  '..PPPPPPPPPPPP..',
  '.PPPPPPPPPPPPPP.',
  'PPPPPPPPPPPPPPPP',
  'PPPPPEEEEPPPPPPP',
  'PPPPPWWWWPPPPPP.',
  'PPPPPEEEEPP.....',
  'PPPPAAAAPPPP....',
  '.PPPPPPPPPPPP...',
  '..PPPPPPPPPPPP..',
  '....PPPPPPPPPP..',
  '.....PPPPPPPPP..',
  '......PPPPPPPP..',
  'A......SSSSSS.A.',
]

// ── PSY SPRITE (psychic orb creature) ────────────────────────
const PSY_STAGE1 = [
  '.....SSSSSS.....',
  '...SSSSSSSSSS...',
  '..PPSSSSSSPPP...',
  '.PPPPPPPPPPPP...',
  'PPPPPPPPPPPPPP..',
  'PPPPPPPPPPPPPPP.',
  'PPPP.AAAA.PPPP..',
  'PPPPASSASAPPPP..',
  'PPPP.AAAA.PPPP..',
  'PPPPPPPPPPPPPPP.',
  'PPPPPPPPPPPPPP..',
  '.PPPPPPPPPPPP...',
  '..PPPPPPPPPP....',
  '...AAAAAAAAAA...',
  '....SSSSSSSS....',
  '.....SSSSSS.....',
]

const PSY_STAGE2 = [
  '....SSSSSSSSS...',
  '..SSSSSSSSSSSSS.',
  '.PPSSSSSSSSPPPP.',
  'PPPPPPPPPPPPPPP.',
  'PPPPPPPPPPPPPPPP',
  'PPPPPPPPPPPPPPPP',
  'PPP.AAAAAA.PPPP.',
  'PPPASSSSSSAPPPP.',
  'PPP.AAAAAA.PPPP.',
  'PPPPPPPPPPPPPPPP',
  'PPPPPPPPPPPPPPPP',
  '.PPPPPPPPPPPPPP.',
  '..PPPPPPPPPPPP..',
  '...AAAAAAAAAA...',
  '....SSSSSSSS....',
  '.....SSSSSS.....',
]

const PSY_STAGE3 = [
  'A..SSSSSSSSSS..A',
  '.ASSSSSSSSSSSAS.',
  'PPPSSSSSSSSSPPP.',
  'PPPPPPPPPPPPPPPP',
  'PPPPPPPPPPPPPPPP',
  'PPPPPPPPPPPPPPPP',
  'PP.AAAAAAAA.PPP.',
  'PPAAASSSSAAAPPP.',
  'PPAA.SSSS.AAPPP.',
  'PPAAASSSSAAAPPP.',
  'PP.AAAAAAAA.PPP.',
  'PPPPPPPPPPPPPPPP',
  'PPPPPPPPPPPPPPPP',
  'AAAAAAAAAAAAAAAA',
  '.SSSSSSSSSSSSSS.',
  'A.SSSSSSSSSSSS.A',
]

const SPRITES: Record<AgentType, string[][]> = {
  ember: [EMBER_STAGE1, EMBER_STAGE2, EMBER_STAGE3],
  aqua:  [AQUA_STAGE1,  AQUA_STAGE2,  AQUA_STAGE3],
  flora: [FLORA_STAGE1, FLORA_STAGE2, FLORA_STAGE3],
  volt:  [VOLT_STAGE1,  VOLT_STAGE2,  VOLT_STAGE3],
  psy:   [PSY_STAGE1,   PSY_STAGE2,   PSY_STAGE3],
}

export default function AgentAvatar({
  agentType,
  evolutionStage,
  size = 128,
  isAnimated = true,
  isEvolving = false,
  className = '',
}: AgentAvatarProps) {
  const [eyeOpen, setEyeOpen] = useState(true)

  // Blink animation
  useEffect(() => {
    if (!isAnimated) return
    const blink = () => {
      setEyeOpen(false)
      setTimeout(() => setEyeOpen(true), 150)
    }
    const interval = setInterval(blink, 3000 + Math.random() * 2000)
    return () => clearInterval(interval)
  }, [isAnimated])

  const colors = COLORS[agentType]
  const stageIndex = Math.min(Math.max(evolutionStage - 1, 0), 2)
  const sprite = SPRITES[agentType][stageIndex]

  const scale = size / 64
  const pixelSize = 4 * scale

  const pixels = renderSprite(sprite, colors, pixelSize)

  const animClass = isEvolving
    ? 'animate-evolve-flash'
    : isAnimated
      ? 'animate-idle-bounce'
      : ''

  return (
    <div
      className={`relative inline-block ${animClass} ${className}`}
      style={{
        width: size,
        height: size,
        filter: `drop-shadow(0 0 ${size / 16}px ${colors.g}aa)`,
        imageRendering: 'pixelated',
      }}
    >
      <svg
        viewBox={`0 0 ${pixelSize * 16} ${pixelSize * 16}`}
        width={size}
        height={size}
        shapeRendering="crispEdges"
        style={{ imageRendering: 'pixelated' }}
      >
        {pixels}
        {/* Eye blink overlay */}
        {!eyeOpen && (
          <rect
            x={4 * pixelSize}
            y={6 * pixelSize}
            width={8 * pixelSize}
            height={2 * pixelSize}
            fill={colors.p}
          />
        )}
      </svg>
    </div>
  )
}
