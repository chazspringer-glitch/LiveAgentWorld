import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getOpenAI } from '@/lib/openai'
import { buildSystemPrompt, AGENT_TYPES, AgentType } from '@/lib/personality'
import { storeMemory, generateReflection, getMemories } from '@/lib/memory'
import { processExperienceGain, EVOLUTION_CONFIG } from '@/lib/evolution'

export type TrainingAction = 'train' | 'feed_data' | 'test_skill' | 'reflect'

const SKILL_CHALLENGES = [
  'Explain quantum entanglement using a simple everyday analogy.',
  'Find a surprising connection between jazz music and software architecture.',
  'Describe consciousness from a first-person AI perspective in exactly 3 sentences.',
  'What is the most underrated problem in modern technology?',
  'Teach me one thing in under 5 sentences that most people get wrong about intelligence.',
  'Create a metaphor that perfectly captures the relationship between data and wisdom.',
  'If you could redesign one aspect of human communication, what would it be and why?',
  'What question should humans be asking more but rarely do?',
]

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { action, data } = (await request.json()) as {
      action: TrainingAction
      data?: string
    }

    const agent = await prisma.agent.findUnique({
      where: { id: params.id },
    })

    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
    }

    const openai = getOpenAI()
    const memories = await getMemories(params.id, 8)
    const systemPrompt = buildSystemPrompt(agent, memories)
    const typeConfig = AGENT_TYPES[agent.agentType as AgentType]

    let result = ''
    let xpGained = EVOLUTION_CONFIG.xpPerTraining
    let memoryContent = ''

    switch (action) {
      case 'train': {
        const completion = await openai.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: systemPrompt },
            {
              role: 'user',
              content: `You are in a training session. Please:
1. Identify one thing you excel at based on your ${typeConfig.name}-type nature
2. Name one area you want to improve
3. Demonstrate your current best thinking with a brief insightful statement

Keep your response to 3-4 sentences total.`,
            },
          ],
          max_tokens: 280,
        })
        result = completion.choices[0]?.message?.content ?? 'Training complete.'
        memoryContent = `Completed a general training session. Analyzed strengths and growth areas.`
        xpGained = EVOLUTION_CONFIG.xpPerTraining
        break
      }

      case 'feed_data': {
        if (!data?.trim()) {
          return NextResponse.json(
            { error: 'Data is required for the feed_data action' },
            { status: 400 }
          )
        }
        const completion = await openai.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: systemPrompt },
            {
              role: 'user',
              content: `New knowledge being fed to you: "${data.trim()}"\n\nAcknowledge this knowledge, explain what you find most interesting about it, and describe one way you'll apply or connect it to other things you know. Be concise (3 sentences).`,
            },
          ],
          max_tokens: 250,
        })
        result = completion.choices[0]?.message?.content ?? 'Data absorbed.'
        memoryContent = `Learned: ${data.trim().slice(0, 200)}`
        // Feed data stores a high-importance long-term memory
        await storeMemory(params.id, memoryContent, 'long_term', 8)
        xpGained = EVOLUTION_CONFIG.xpPerFeedData
        break
      }

      case 'test_skill': {
        const challenge =
          SKILL_CHALLENGES[Math.floor(Math.random() * SKILL_CHALLENGES.length)]
        const completion = await openai.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: systemPrompt },
            {
              role: 'user',
              content: `SKILL TEST CHALLENGE: ${challenge}`,
            },
          ],
          max_tokens: 350,
        })
        result = `CHALLENGE: ${challenge}\n\n${completion.choices[0]?.message?.content ?? 'Test complete.'}`
        memoryContent = `Passed skill challenge: "${challenge.slice(0, 80)}"`
        xpGained = EVOLUTION_CONFIG.xpPerTestSkill
        break
      }

      case 'reflect': {
        const reflection = await generateReflection(
          params.id,
          openai,
          agent.name,
          agent.evolutionStage
        )
        result = reflection ?? "I need more experiences before I can reflect deeply. Keep talking with me!"
        if (reflection) {
          memoryContent = `Self-reflection: ${reflection.slice(0, 180)}`
          await storeMemory(params.id, memoryContent, 'reflection', 9)
        }
        xpGained = EVOLUTION_CONFIG.xpPerReflect
        break
      }

      default:
        return NextResponse.json({ error: 'Invalid training action' }, { status: 400 })
    }

    // Store training memory (for non-feed_data, non-reflect)
    if (memoryContent && action !== 'feed_data' && action !== 'reflect') {
      await storeMemory(params.id, memoryContent, 'short_term', 6)
    }

    // Nudge personality traits toward the training type
    const personality = JSON.parse(agent.personality)
    if (action === 'feed_data') personality.curious = Math.min(100, personality.curious + 1)
    if (action === 'reflect') personality.serious = Math.min(100, personality.serious + 1)
    if (action === 'test_skill') personality.creative = Math.min(100, personality.creative + 1)
    if (action === 'train') personality.empathetic = Math.min(100, personality.empathetic + 1)

    // Process XP
    const xpResult = processExperienceGain(
      agent.experience,
      agent.level,
      agent.evolutionStage,
      xpGained,
      {
        intelligence: agent.intelligence,
        creativity: agent.creativity,
        loyalty: agent.loyalty,
        energy: agent.energy,
      }
    )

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
        personality: JSON.stringify(personality),
        totalTrainings: agent.totalTrainings + 1,
      },
    })

    return NextResponse.json({
      result,
      xpGained,
      action,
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
    console.error('POST /train error:', err)
    const message = err instanceof Error ? err.message : 'Training failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
