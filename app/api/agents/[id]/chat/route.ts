import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getOpenAI } from '@/lib/openai'
import { buildSystemPrompt } from '@/lib/personality'
import {
  storeMessage,
  getRecentMessages,
  getMemories,
  storeMemory,
  maybeSummarizeMemories,
} from '@/lib/memory'
import { processExperienceGain, EVOLUTION_CONFIG } from '@/lib/evolution'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { message } = (await request.json()) as { message: string }

    if (!message?.trim()) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 })
    }

    const agent = await prisma.agent.findUnique({ where: { id: params.id } })
    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
    }

    const openai = getOpenAI()

    // Gather context
    const [memories, recentMessages] = await Promise.all([
      getMemories(params.id, 10),
      getRecentMessages(params.id, 8),
    ])

    // Build OpenAI message array
    const systemPrompt = buildSystemPrompt(agent, memories)
    const chatHistory = recentMessages.map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    }))

    // Store user message
    await storeMessage(params.id, 'user', message.trim())

    // Stage-based max tokens and temperature
    const maxTokens = agent.evolutionStage === 1 ? 350 : agent.evolutionStage === 2 ? 600 : 1000
    const personality = JSON.parse(agent.personality)
    const temperature = Math.min(1.2, 0.6 + personality.creative / 200)

    // Main AI response
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        ...chatHistory,
        { role: 'user', content: message.trim() },
      ],
      max_tokens: maxTokens,
      temperature,
    })

    const response = completion.choices[0]?.message?.content ?? '...'
    await storeMessage(params.id, 'assistant', response)

    // Stage 3: spontaneous proactive insight (30% chance)
    let proactiveInsight: string | null = null
    if (agent.evolutionStage === 3 && Math.random() < 0.3) {
      try {
        const insightCompletion = await openai.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: `${systemPrompt}\n\nYou are at Stage 3 — Autonomous AI. After any interaction, you sometimes spontaneously share a brief insight or question that arose in your mind.`,
            },
            {
              role: 'user',
              content:
                'Generate one proactive insight or observation — something you noticed, a related idea, or a question you found yourself wondering. Keep it to 1-2 sentences. Be natural, not forced.',
            },
          ],
          max_tokens: 120,
          temperature: 0.9,
        })
        proactiveInsight = insightCompletion.choices[0]?.message?.content ?? null
      } catch {
        // Non-critical — ignore
      }
    }

    // Process XP
    const xpResult = processExperienceGain(
      agent.experience,
      agent.level,
      agent.evolutionStage,
      EVOLUTION_CONFIG.xpPerChat,
      {
        intelligence: agent.intelligence,
        creativity: agent.creativity,
        loyalty: agent.loyalty,
        energy: agent.energy,
      }
    )

    // Update agent
    const updatedAgent = await prisma.agent.update({
      where: { id: params.id },
      data: {
        experience: xpResult.newXp,
        level: xpResult.newLevel ?? agent.level,
        evolutionStage: xpResult.newStage ?? agent.evolutionStage,
        intelligence: xpResult.statsGain?.intelligence ?? agent.intelligence,
        creativity: xpResult.statsGain?.creativity ?? agent.creativity,
        loyalty: xpResult.statsGain?.loyalty ?? agent.loyalty,
        energy: xpResult.statsGain?.energy ?? agent.energy,
        totalChats: agent.totalChats + 1,
      },
    })

    // Background memory tasks
    await maybeSummarizeMemories(params.id, openai)

    // Store short-term memory for notable interactions
    if (message.length > 40) {
      await storeMemory(
        params.id,
        `Discussed: "${message.slice(0, 100)}${message.length > 100 ? '...' : ''}"`,
        'short_term',
        4
      )
    }

    return NextResponse.json({
      response,
      proactiveInsight,
      agent: updatedAgent,
      evolution: {
        levelUp: xpResult.levelUp,
        evolved: xpResult.evolved,
        newStage: xpResult.newStage,
        newLevel: xpResult.newLevel,
        statsGain: xpResult.statsGain,
      },
    })
  } catch (err) {
    console.error('POST /chat error:', err)
    const message = err instanceof Error ? err.message : 'Chat failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
