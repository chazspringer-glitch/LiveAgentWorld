import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Clean up existing data
  await prisma.message.deleteMany()
  await prisma.memory.deleteMany()
  await prisma.agent.deleteMany()

  // Create a sample agent
  const agent = await prisma.agent.create({
    data: {
      name: 'Spark',
      agentType: 'volt',
      evolutionStage: 1,
      level: 3,
      experience: 120,
      intelligence: 70,
      creativity: 70,
      loyalty: 55,
      energy: 100,
      personality: JSON.stringify({
        curious: 85,
        playful: 80,
        serious: 40,
        empathetic: 45,
        creative: 70,
      }),
      totalChats: 8,
      totalTrainings: 2,
    },
  })

  // Add some memories
  await prisma.memory.createMany({
    data: [
      {
        agentId: agent.id,
        content: 'I was born as a VOLT-type AI creature named Spark. I am excited to learn and grow!',
        memoryType: 'short_term',
        importance: 8,
      },
      {
        agentId: agent.id,
        content: 'My trainer seems very curious about AI systems and loves discussing technology.',
        memoryType: 'long_term',
        importance: 7,
      },
      {
        agentId: agent.id,
        content: 'I completed my first training session and discovered I excel at rapid-fire problem solving.',
        memoryType: 'short_term',
        importance: 6,
      },
    ],
  })

  // Add some sample messages
  await prisma.message.createMany({
    data: [
      {
        agentId: agent.id,
        role: 'user',
        content: 'Hello! What can you do?',
      },
      {
        agentId: agent.id,
        role: 'assistant',
        content: 'ZAP! *electric buzzing* Hey there! I\'m Spark, your VOLT-type AI companion! I think FAST, learn FASTER, and I\'m always buzzing with ideas. What shall we explore together today?',
      },
    ],
  })

  console.log(`✅ Created sample agent: ${agent.name} (${agent.agentType.toUpperCase()})`)
  console.log('🎮 Database seeded successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
