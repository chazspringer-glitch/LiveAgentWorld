import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { AGENT_TYPES, AgentType } from '@/lib/personality'

export async function GET() {
  try {
    const agents = await prisma.agent.findMany({
      orderBy: { updatedAt: 'desc' },
      include: {
        _count: { select: { messages: true, memories: true } },
      },
    })
    return NextResponse.json(agents)
  } catch (err) {
    console.error('GET /api/agents error:', err)
    return NextResponse.json({ error: 'Failed to fetch agents' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, agentType } = body as { name: string; agentType: string }

    if (!name?.trim()) {
      return NextResponse.json({ error: 'Agent name is required' }, { status: 400 })
    }
    if (!agentType || !AGENT_TYPES[agentType as AgentType]) {
      return NextResponse.json({ error: 'Invalid agent type' }, { status: 400 })
    }

    const typeConfig = AGENT_TYPES[agentType as AgentType]

    const agent = await prisma.agent.create({
      data: {
        name: name.trim(),
        agentType,
        evolutionStage: 1,
        level: 1,
        experience: 0,
        intelligence: typeConfig.baseStats.intelligence,
        creativity: typeConfig.baseStats.creativity,
        loyalty: typeConfig.baseStats.loyalty,
        energy: typeConfig.baseStats.energy,
        personality: JSON.stringify(typeConfig.basePersonality),
        totalChats: 0,
        totalTrainings: 0,
      },
    })

    // Store birth memory
    await prisma.memory.create({
      data: {
        agentId: agent.id,
        content: `I was born as a ${typeConfig.name}-type AI creature. My name is ${name}. I am ${typeConfig.description.toLowerCase()} I look forward to growing with my trainer.`,
        memoryType: 'short_term',
        importance: 9,
      },
    })

    return NextResponse.json(agent, { status: 201 })
  } catch (err) {
    console.error('POST /api/agents error:', err)
    return NextResponse.json({ error: 'Failed to create agent' }, { status: 500 })
  }
}
