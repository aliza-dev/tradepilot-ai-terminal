/**
 * Lightweight UI feedback via the Web Audio API (no external assets).
 * Volume is kept low for a subtle, premium feel.
 */

const MASTER_GAIN = 0.14

let sharedContext: AudioContext | null = null

function getAudioContext(): AudioContext {
  if (typeof window === 'undefined') {
    throw new Error('Web Audio is only available in the browser')
  }
  if (!sharedContext) {
    sharedContext = new AudioContext()
  }
  return sharedContext
}

function connectMaster(audioContext: AudioContext): GainNode {
  const master = audioContext.createGain()
  master.gain.value = MASTER_GAIN
  master.connect(audioContext.destination)
  return master
}

function beep(
  audioContext: AudioContext,
  destination: AudioNode,
  frequency: number,
  durationSec: number,
  type: OscillatorType,
  when: number,
): void {
  const osc = audioContext.createOscillator()
  const gain = audioContext.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(frequency, when)
  gain.gain.setValueAtTime(0.0001, when)
  gain.gain.exponentialRampToValueAtTime(0.32, when + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.0001, when + durationSec)
  osc.connect(gain)
  gain.connect(destination)
  osc.start(when)
  osc.stop(when + durationSec + 0.02)
}

/**
 * Plays a short synthesized UI sound. Safe to call from event handlers;
 * resumes the AudioContext on first user interaction if needed.
 */
export function playUIAudio(type: 'click' | 'success' | 'alert'): void {
  try {
    const ctx = getAudioContext()
    if (ctx.state === 'suspended') {
      void ctx.resume()
    }

    const master = connectMaster(ctx)
    const now = ctx.currentTime

    switch (type) {
      case 'click': {
        const osc = ctx.createOscillator()
        const g = ctx.createGain()
        const filter = ctx.createBiquadFilter()
        filter.type = 'lowpass'
        filter.frequency.setValueAtTime(900, now)
        filter.Q.setValueAtTime(2.2, now)
        osc.type = 'triangle'
        osc.frequency.setValueAtTime(165, now)
        osc.frequency.exponentialRampToValueAtTime(95, now + 0.045)
        g.gain.setValueAtTime(0.0001, now)
        g.gain.exponentialRampToValueAtTime(0.4, now + 0.006)
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055)
        osc.connect(filter)
        filter.connect(g)
        g.connect(master)
        osc.start(now)
        osc.stop(now + 0.07)
        break
      }
      case 'success': {
        beep(ctx, master, 523.25, 0.11, 'sine', now)
        beep(ctx, master, 659.25, 0.14, 'sine', now + 0.07)
        beep(ctx, master, 783.99, 0.18, 'sine', now + 0.15)
        break
      }
      case 'alert': {
        const osc = ctx.createOscillator()
        const g = ctx.createGain()
        osc.type = 'sawtooth'
        osc.frequency.setValueAtTime(185, now)
        osc.frequency.linearRampToValueAtTime(142, now + 0.22)
        g.gain.setValueAtTime(0.0001, now)
        g.gain.exponentialRampToValueAtTime(0.22, now + 0.02)
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.28)
        const filter = ctx.createBiquadFilter()
        filter.type = 'lowpass'
        filter.frequency.setValueAtTime(520, now)
        osc.connect(filter)
        filter.connect(g)
        g.connect(master)
        osc.start(now)
        osc.stop(now + 0.32)
        break
      }
    }
  } catch {
    // Ignore playback failures (autoplay policies, missing API, etc.)
  }
}
