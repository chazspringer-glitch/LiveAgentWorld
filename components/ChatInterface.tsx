'use client'

import React, { useState, useRef, useEffect } from 'react'
import PixelButton from './PixelButton'
import { playSound } from '@/lib/sound'
import { AGENT_TYPES, AgentType } from '@/lib/personality'

interface Message {
  id: string
  role: string
  content: string
  createdAt: string
}

interface ChatInterfaceProps {
  agentId: string
  agentName: string
  agentType: string
  evolutionStage: number
  messages: Message[]
  onNewMessage: (response: {
    response: string
    proactiveInsight: string | null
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

function formatTime(dateStr: string): string {
  return new Date(dateStr).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}

export default function ChatInterface({
  agentId,
  agentName,
  agentType,
  evolutionStage,
  messages,
  onNewMessage,
}: ChatInterfaceProps) {
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [localMessages, setLocalMessages] = useState<Message[]>(messages)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const typeConfig = AGENT_TYPES[agentType as AgentType]

  useEffect(() => {
    setLocalMessages(messages)
  }, [messages])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [localMessages])

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return

    const userMsg: Message = {
      id: `temp-${Date.now()}`,
      role: 'user',
      content: input.trim(),
      createdAt: new Date().toISOString(),
    }

    setLocalMessages((prev) => [...prev, userMsg])
    setInput('')
    setIsLoading(true)
    setError(null)
    playSound('message')

    try {
      const res = await fetch(`/api/agents/${agentId}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: input.trim() }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Chat request failed')
      }

      const assistantMsg: Message = {
        id: `temp-assistant-${Date.now()}`,
        role: 'assistant',
        content: data.response,
        createdAt: new Date().toISOString(),
      }

      setLocalMessages((prev) => [...prev, assistantMsg])

      // Show proactive insight as a separate message if available
      if (data.proactiveInsight) {
        setTimeout(() => {
          const insightMsg: Message = {
            id: `temp-insight-${Date.now()}`,
            role: 'assistant',
            content: `💭 ${data.proactiveInsight}`,
            createdAt: new Date().toISOString(),
          }
          setLocalMessages((prev) => [...prev, insightMsg])
          playSound('notification')
        }, 1200)
      }

      onNewMessage(data)
      playSound('message')
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Something went wrong'
      setError(msg)
      playSound('error')
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="pixel-panel flex flex-col h-full">
      {/* Header */}
      <div
        className="flex items-center justify-between p-2 border-b-2 border-gb-dark"
        style={{ borderBottomColor: typeConfig.color }}
      >
        <span className="text-pixel-xs text-gb-lightest">CHAT TERMINAL</span>
        <div className="flex items-center gap-2">
          <span
            className="text-pixel-xs"
            style={{ color: typeConfig.color }}
          >
            {typeConfig.emoji} {agentName}
          </span>
          <div
            className="w-2 h-2 rounded-full animate-pulse"
            style={{ backgroundColor: typeConfig.color }}
          />
        </div>
      </div>

      {/* Messages */}
      <div
        className="flex-1 overflow-y-auto p-3 space-y-3 terminal-scroll"
        style={{ minHeight: 0 }}
      >
        {localMessages.length === 0 ? (
          <div className="text-center py-6 space-y-2">
            <div className="text-pixel-xs text-gb-dark">NO MESSAGES YET</div>
            <div className="text-pixel-xs text-gb-light blink-cursor">
              SAY HELLO TO YOUR CREATURE
            </div>
          </div>
        ) : (
          localMessages.map((msg) => {
            const isUser = msg.role === 'user'
            const isInsight = msg.content.startsWith('💭')
            return (
              <div
                key={msg.id}
                className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-slide-up`}
              >
                <div
                  className={`max-w-[85%] border-2 px-3 py-2 space-y-1 ${
                    isUser
                      ? 'border-gb-light'
                      : isInsight
                        ? 'border-purple-600'
                        : ''
                  }`}
                  style={{
                    borderColor: isUser
                      ? '#8bac0f'
                      : isInsight
                        ? '#9900ff'
                        : typeConfig.color,
                    backgroundColor: isUser
                      ? '#8bac0f22'
                      : isInsight
                        ? '#9900ff11'
                        : `${typeConfig.color}11`,
                  }}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className="text-pixel-xs"
                      style={{
                        color: isUser
                          ? '#8bac0f'
                          : isInsight
                            ? '#9900ff'
                            : typeConfig.color,
                        fontSize: '7px',
                      }}
                    >
                      {isUser
                        ? '▶ YOU'
                        : isInsight
                          ? '◈ INSIGHT'
                          : `◆ ${agentName.toUpperCase()}`}
                    </span>
                    <span
                      className="text-gb-dark"
                      style={{ fontSize: '7px' }}
                    >
                      {formatTime(msg.createdAt)}
                    </span>
                  </div>
                  <p
                    className="text-gb-white leading-relaxed whitespace-pre-wrap"
                    style={{ fontSize: '10px', lineHeight: '1.7' }}
                  >
                    {msg.content}
                  </p>
                </div>
              </div>
            )
          })
        )}

        {/* Loading indicator */}
        {isLoading && (
          <div className="flex justify-start animate-slide-up">
            <div
              className="border-2 px-3 py-2"
              style={{ borderColor: typeConfig.color }}
            >
              <span
                className="text-pixel-xs animate-blink"
                style={{ color: typeConfig.color }}
              >
                {agentName} IS THINKING...
              </span>
            </div>
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="flex justify-center">
            <div className="border-2 border-red-600 px-3 py-2 text-red-400">
              <span style={{ fontSize: '9px' }}>⚠ {error}</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input area */}
      <div className="border-t-2 border-gb-dark p-2 space-y-2">
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <span className="absolute left-2 top-2 text-gb-light text-pixel-xs">
              &gt;
            </span>
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="TYPE YOUR MESSAGE..."
              rows={2}
              disabled={isLoading}
              className="
                w-full pl-6 pr-2 py-2 bg-gb-darkest border-2 border-gb-dark
                text-gb-lightest resize-none outline-none
                focus:border-gb-lightest transition-colors
                placeholder-gb-dark terminal-scroll
              "
              style={{ fontSize: '10px', fontFamily: '"Press Start 2P", cursive' }}
            />
          </div>
          <PixelButton
            onClick={sendMessage}
            disabled={!input.trim()}
            loading={isLoading}
            variant="primary"
            size="sm"
            className="self-end"
          >
            SEND
          </PixelButton>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-pixel-xs text-gb-dark">
            ENTER TO SEND • SHIFT+ENTER FOR NEWLINE
          </span>
          <span className="text-pixel-xs text-gb-dark">
            STAGE {evolutionStage}/3
          </span>
        </div>
      </div>
    </div>
  )
}
