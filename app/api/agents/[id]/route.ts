import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const agent = await prisma.agent.findUnique({
      where: { id: params.id },
      include: {
        memories: {
          orderBy: [{ importance: 'desc' }, { createdAt: 'desc' }],
          take: 30,
        },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 30,
        },
      },
    })

    if (!agent) {
      return NextResponse.json({ error: 'Agent not found' }, { status: 404 })
    }

    // Reverse messages to chronological order
    agent.messages = agent.messages.reverse()

    return NextResponse.json(agent)
  } catch (err) {
    console.error('GET /api/agents/[id] error:', err)
    return NextResponse.json({ error: 'Failed to fetch agent' }, { status: 500 })
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.agent.delete({ where: { id: params.id } })
    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('DELETE /api/agents/[id] error:', err)
    return NextResponse.json({ error: 'Failed to delete agent' }, { status: 500 })
  }
}
