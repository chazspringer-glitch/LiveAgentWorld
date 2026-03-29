import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { calculateEvolutionStage, getEvolutionProgress, calculateLevel } from '@/lib/evolution'
import { AGENT_TYPES, AgentType } from '@/lib/personality'

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const agent = await prisma.agent.findUnique({ where: { id: params.id } })

    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
    }

    const typeConfig = AGENT_TYPES[agent.agentType as AgentType]
    const currentStage = calculateEvolutionStage(agent.experience)
    const currentLevel = calculateLevel(agent.experience)
    const progress = getEvolutionProgress(agent.experience, currentStage)
    const evolutionName = typeConfig.evolutionNames[currentStage - 1]

    return NextResponse.json({
      currentStage,
      currentLevel,
      evolutionName,
      experience: agent.experience,
      progress,
      allStageNames: typeConfig.evolutionNames,
    })
  } catch (err) {
    console.error('GET /evolve error:', err)
    return NextResponse.json({ error: 'Failed to get evolution status' }, { status: 500 })
  }
}
