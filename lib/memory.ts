import { prisma } from './db'
import OpenAI from 'openai'

const MAX_SHORT_TERM_MEMORIES = 12
const SUMMARIZE_EVERY_N_MESSAGES = 20

export async function storeMessage(agentId: string, role: string, content: string) {
  return prisma.message.create({
    data: { agentId, role, content },
  })
}

export async function getRecentMessages(agentId: string, limit = 10) {
  const messages = await prisma.message.findMany({
    where: { agentId },
    orderBy: { createdAt: 'desc' },
    take: limit,
  })
  return messages.reverse()
}

export async function storeMemory(
  agentId: string,
  content: string,
  memoryType: 'short_term' | 'long_term' | 'reflection',
  importance = 5
) {
  // Prune oldest short-term memories when at capacity
  if (memoryType === 'short_term') {
    const count = await prisma.memory.count({
      where: { agentId, memoryType: 'short_term' },
    })
    if (count >= MAX_SHORT_TERM_MEMORIES) {
      const oldest = await prisma.memory.findFirst({
        where: { agentId, memoryType: 'short_term' },
        orderBy: { importance: 'asc' },
      })
      if (oldest) await prisma.memory.delete({ where: { id: oldest.id } })
    }
  }

  return prisma.memory.create({
    data: { agentId, content, memoryType, importance },
  })
}

export async function getMemories(agentId: string, limit = 15) {
  return prisma.memory.findMany({
    where: { agentId },
    orderBy: [{ importance: 'desc' }, { createdAt: 'desc' }],
    take: limit,
  })
}

export async function maybeSummarizeMemories(
  agentId: string,
  openai: OpenAI
): Promise<void> {
  const totalMessages = await prisma.message.count({ where: { agentId } })

  if (totalMessages % SUMMARIZE_EVERY_N_MESSAGES !== 0) return

  const recentMessages = await getRecentMessages(agentId, SUMMARIZE_EVERY_N_MESSAGES)
  if (recentMessages.length < 5) return

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content:
            'You are a memory summarizer for an AI creature. Create a concise 1-2 sentence summary capturing key topics, user preferences, and important context from this conversation segment.',
        },
        {
          role: 'user',
          content: `Summarize this conversation:\n${recentMessages
            .map((m) => `${m.role}: ${m.content}`)
            .join('\n')}`,
        },
      ],
      max_tokens: 150,
    })

    const summary = response.choices[0]?.message?.content
    if (summary) {
      await storeMemory(agentId, summary, 'long_term', 7)
    }
  } catch (err) {
    console.error('Memory summarization error:', err)
  }
}

export async function generateReflection(
  agentId: string,
  openai: OpenAI,
  agentName: string,
  evolutionStage: number
): Promise<string | null> {
  const longTermMemories = await prisma.memory.findMany({
    where: { agentId, memoryType: { in: ['long_term', 'reflection'] } },
    orderBy: { createdAt: 'desc' },
    take: 8,
  })

  if (longTermMemories.length < 2) {
    return "I haven't had enough experiences yet to reflect deeply. Let's talk more!"
  }

  const depthInstruction =
    evolutionStage >= 3
      ? 'Write a deep, philosophical 3-4 sentence reflection showing genuine growth and self-awareness.'
      : 'Write a brief, personal 2-3 sentence reflection on what you have learned.'

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are ${agentName}, an AI creature reflecting on your experiences. ${depthInstruction}`,
        },
        {
          role: 'user',
          content: `Your memories:\n${longTermMemories
            .map((m) => m.content)
            .join('\n')}\n\nReflect on these experiences authentically.`,
        },
      ],
      max_tokens: 250,
    })

    return response.choices[0]?.message?.content || null
  } catch (err) {
    console.error('Reflection generation error:', err)
    return null
  }
}
