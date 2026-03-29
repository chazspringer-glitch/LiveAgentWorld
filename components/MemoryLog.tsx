'use client'

import React, { useEffect, useRef } from 'react'

interface Memory {
  id: string
  content: string
  memoryType: string
  importance: number
  createdAt: string
}

interface MemoryLogProps {
  memories: Memory[]
}

const MEMORY_TYPE_CONFIG: Record<
  string,
  { label: string; color: string; prefix: string }
> = {
  short_term: { label: 'STM', color: '#8bac0f',  prefix: '>' },
  long_term:  { label: 'LTM', color: '#ffcc00',  prefix: '»' },
  reflection: { label: 'REF', color: '#9900ff',  prefix: '★' },
}

function formatTime(dateStr: string): string {
  const date = new Date(dateStr)
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}

export default function MemoryLog({ memories }: MemoryLogProps) {
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [memories])

  const sorted = [...memories].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  )

  return (
    <div className="pixel-panel flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-2 border-b-2 border-gb-dark">
        <span className="text-pixel-xs text-gb-lightest">MEMORY LOG</span>
        <span className="text-pixel-xs text-gb-light">{memories.length} ENTRIES</span>
      </div>

      {/* Legend */}
      <div className="flex gap-2 px-2 py-1 border-b border-gb-dark">
        {Object.entries(MEMORY_TYPE_CONFIG).map(([type, cfg]) => (
          <div key={type} className="flex items-center gap-1">
            <span className="text-pixel-xs" style={{ color: cfg.color }}>
              {cfg.prefix}
            </span>
            <span className="text-pixel-xs text-gb-dark">{cfg.label}</span>
          </div>
        ))}
      </div>

      {/* Scrollable log */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-2 space-y-1 terminal-scroll"
        style={{ minHeight: 0, maxHeight: '280px' }}
      >
        {sorted.length === 0 ? (
          <div className="text-pixel-xs text-gb-dark text-center py-4">
            <span className="animate-blink">_</span> NO MEMORIES YET
          </div>
        ) : (
          sorted.map((mem) => {
            const cfg =
              MEMORY_TYPE_CONFIG[mem.memoryType] ??
              MEMORY_TYPE_CONFIG.short_term
            return (
              <div
                key={mem.id}
                className="flex gap-2 items-start animate-fade-in"
              >
                <span
                  className="text-pixel-xs flex-shrink-0 mt-0.5"
                  style={{ color: cfg.color }}
                >
                  {cfg.prefix}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1 mb-0.5">
                    <span
                      className="text-pixel-xs"
                      style={{ color: cfg.color, fontSize: '7px' }}
                    >
                      [{cfg.label}]
                    </span>
                    <span
                      className="text-pixel-xs text-gb-dark"
                      style={{ fontSize: '7px' }}
                    >
                      {formatTime(mem.createdAt)}
                    </span>
                    {mem.importance >= 8 && (
                      <span style={{ fontSize: '8px' }}>⭐</span>
                    )}
                  </div>
                  <p
                    className="text-gb-light leading-relaxed"
                    style={{ fontSize: '8px', lineHeight: '1.6' }}
                  >
                    {mem.content}
                  </p>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
