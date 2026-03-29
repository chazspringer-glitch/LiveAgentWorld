export const EVOLUTION_CONFIG = {
  xpPerChat: 15,
  xpPerTraining: 35,
  xpPerFeedData: 52,
  xpPerTestSkill: 42,
  xpPerReflect: 28,
  stage2XpThreshold: 500,
  stage3XpThreshold: 2000,
}

export interface EvolutionResult {
  evolved: boolean
  levelUp: boolean
  newStage?: number
  newLevel?: number
  statsGain?: {
    intelligence: number
    creativity: number
    loyalty: number
    energy: number
  }
}

export function calculateLevel(experience: number): number {
  // Level = floor(sqrt(xp / 50)) + 1, max 50
  return Math.min(50, Math.floor(Math.sqrt(experience / 50)) + 1)
}

export function xpToNextLevel(currentLevel: number): number {
  return Math.pow(currentLevel, 2) * 50
}

export function calculateEvolutionStage(experience: number): number {
  if (experience >= EVOLUTION_CONFIG.stage3XpThreshold) return 3
  if (experience >= EVOLUTION_CONFIG.stage2XpThreshold) return 2
  return 1
}

export function getEvolutionProgress(
  experience: number,
  currentStage: number
): { current: number; needed: number; percentage: number; stageXp: number } {
  if (currentStage >= 3) {
    return {
      current: experience,
      needed: EVOLUTION_CONFIG.stage3XpThreshold,
      percentage: 100,
      stageXp: experience - EVOLUTION_CONFIG.stage2XpThreshold,
    }
  }

  const threshold =
    currentStage === 1
      ? EVOLUTION_CONFIG.stage2XpThreshold
      : EVOLUTION_CONFIG.stage3XpThreshold

  const prevThreshold =
    currentStage === 1 ? 0 : EVOLUTION_CONFIG.stage2XpThreshold

  const stageXp = Math.max(0, experience - prevThreshold)
  const needed = threshold - prevThreshold
  const percentage = Math.min(100, Math.round((stageXp / needed) * 100))

  return { current: experience, needed: threshold, percentage, stageXp }
}

export function processExperienceGain(
  currentXp: number,
  currentLevel: number,
  currentStage: number,
  xpGained: number,
  currentStats: {
    intelligence: number
    creativity: number
    loyalty: number
    energy: number
  }
): EvolutionResult & { newXp: number } {
  const newXp = currentXp + xpGained
  const newLevel = calculateLevel(newXp)
  const newStage = calculateEvolutionStage(newXp)

  const levelUp = newLevel > currentLevel
  const evolved = newStage > currentStage

  let statsGain: EvolutionResult['statsGain']

  if (levelUp || evolved) {
    const multiplier = evolved ? 4 : 1
    const rand = (min: number, max: number) =>
      Math.floor(Math.random() * (max - min + 1)) + min

    statsGain = {
      intelligence: Math.min(
        100,
        currentStats.intelligence + rand(1, 3) * multiplier
      ),
      creativity: Math.min(
        100,
        currentStats.creativity + rand(1, 3) * multiplier
      ),
      loyalty: Math.min(
        100,
        currentStats.loyalty + rand(1, 2) * multiplier
      ),
      energy: Math.min(
        100,
        currentStats.energy + rand(0, 2) * multiplier
      ),
    }
  }

  return {
    newXp,
    evolved,
    levelUp,
    newStage: evolved ? newStage : undefined,
    newLevel: levelUp ? newLevel : undefined,
    statsGain,
  }
}
