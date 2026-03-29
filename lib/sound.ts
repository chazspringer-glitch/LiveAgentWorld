'use client'

// 8-bit sound synthesis using Web Audio API
// No external sound files needed — everything generated programmatically

type SoundType =
  | 'select'
  | 'confirm'
  | 'message'
  | 'levelUp'
  | 'evolve'
  | 'error'
  | 'train'
  | 'notification'

let audioCtx: AudioContext | null = null

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
  }
  return audioCtx
}

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType = 'square',
  volume = 0.15,
  startTime = 0
): void {
  const ctx = getAudioContext()
  if (!ctx) return

  const oscillator = ctx.createOscillator()
  const gainNode = ctx.createGain()

  oscillator.connect(gainNode)
  gainNode.connect(ctx.destination)

  oscillator.type = type
  oscillator.frequency.setValueAtTime(frequency, ctx.currentTime + startTime)

  gainNode.gain.setValueAtTime(0, ctx.currentTime + startTime)
  gainNode.gain.linearRampToValueAtTime(volume, ctx.currentTime + startTime + 0.01)
  gainNode.gain.exponentialRampToValueAtTime(
    0.001,
    ctx.currentTime + startTime + duration
  )

  oscillator.start(ctx.currentTime + startTime)
  oscillator.stop(ctx.currentTime + startTime + duration)
}

export function playSound(type: SoundType): void {
  try {
    switch (type) {
      case 'select':
        playTone(440, 0.08, 'square', 0.1)
        break

      case 'confirm':
        playTone(523, 0.1, 'square', 0.12)
        playTone(659, 0.1, 'square', 0.12, 0.1)
        break

      case 'message':
        playTone(880, 0.05, 'square', 0.08)
        break

      case 'train':
        playTone(330, 0.08, 'square', 0.12)
        playTone(440, 0.08, 'square', 0.12, 0.1)
        playTone(550, 0.12, 'square', 0.12, 0.2)
        break

      case 'levelUp':
        // Classic ascending arpeggio
        const levelUpNotes = [262, 330, 392, 523, 659, 784, 1047]
        levelUpNotes.forEach((freq, i) => {
          playTone(freq, 0.12, 'square', 0.15, i * 0.08)
        })
        break

      case 'evolve':
        // Dramatic evolution sequence
        const evolveNotes = [130, 164, 196, 261, 329, 392, 523, 659, 880, 1047]
        evolveNotes.forEach((freq, i) => {
          playTone(freq, 0.15, 'square', 0.18, i * 0.1)
        })
        setTimeout(() => {
          playTone(1760, 0.6, 'square', 0.2)
        }, evolveNotes.length * 100 + 100)
        break

      case 'error':
        playTone(220, 0.1, 'square', 0.15)
        playTone(196, 0.2, 'square', 0.15, 0.12)
        break

      case 'notification':
        playTone(660, 0.08, 'square', 0.1)
        playTone(880, 0.1, 'square', 0.1, 0.1)
        break
    }
  } catch {
    // Silently fail if audio context not available
  }
}
