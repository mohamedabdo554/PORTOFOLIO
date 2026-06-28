import { useCallback, useRef } from 'react'

const audioCtxRef: { current: AudioContext | null } = { current: null }

function getCtx(): AudioContext {
  if (!audioCtxRef.current) {
    audioCtxRef.current = new AudioContext()
  }
  return audioCtxRef.current
}

export type SoundType = 'click' | 'success' | 'alert' | 'transmit' | 'powerup' | 'scan' | 'restored'

/* ─── Ambient Digital Hum ─── */
let humOsc: OscillatorNode | null = null
let humGain: GainNode | null = null
let humLfo: OscillatorNode | null = null
let humLfoGain: GainNode | null = null

export function startHum() {
  try {
    const ctx = getCtx()
    if (humOsc) return

    // Main hum: 55 Hz sine, barely audible
    humOsc = ctx.createOscillator()
    humGain = ctx.createGain()
    humOsc.type = 'sine'
    humOsc.frequency.setValueAtTime(55, ctx.currentTime)
    humGain.gain.setValueAtTime(0.0025, ctx.currentTime)
    humOsc.connect(humGain)
    humGain.connect(ctx.destination)
    humOsc.start()

    // Subtle LFO wobble on the hum for analog feel
    humLfo = ctx.createOscillator()
    humLfoGain = ctx.createGain()
    humLfo.type = 'sine'
    humLfo.frequency.setValueAtTime(0.3, ctx.currentTime)
    humLfoGain.gain.setValueAtTime(0.0008, ctx.currentTime)
    humLfo.connect(humLfoGain)
    humLfoGain.connect(humGain.gain)
    humLfo.start()
  } catch {
    // audio not available
  }
}

export function stopHum() {
  try {
    humLfo?.stop()
    humOsc?.stop()
  } catch { /* ignore */ }
  humLfo = null
  humOsc = null
  humLfoGain = null
  humGain = null
}

/* ─── Tactile Click ─── */
function playClick(ctx: AudioContext) {
  // Short noise burst for tactile feel
  const bufSize = ctx.sampleRate * 0.02
  const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < bufSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize)
  }
  const noise = ctx.createBufferSource()
  noise.buffer = buf

  const bandpass = ctx.createBiquadFilter()
  bandpass.type = 'bandpass'
  bandpass.frequency.setValueAtTime(3000, ctx.currentTime)
  bandpass.Q.setValueAtTime(1.5, ctx.currentTime)

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0.015, ctx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.025)

  noise.connect(bandpass)
  bandpass.connect(gain)
  gain.connect(ctx.destination)
  noise.start(ctx.currentTime)
  noise.stop(ctx.currentTime + 0.03)
}

/* ─── "System Restored" chime ─── */
function playRestored(ctx: AudioContext) {
  const notes = [523.25, 659.25, 783.99]
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.12)
    gain.gain.setValueAtTime(0.025, ctx.currentTime + i * 0.12)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.12 + 0.5)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(ctx.currentTime + i * 0.12)
    osc.stop(ctx.currentTime + i * 0.12 + 0.5)
  })
}

export function useAudio(enabled: boolean) {
  const enabledRef = useRef(enabled)
  enabledRef.current = enabled

  const play = useCallback((type: SoundType = 'click') => {
    if (!enabledRef.current) return
    try {
      const ctx = getCtx()

      if (type === 'transmit') {
        const notes = [440, 660, 880, 1320]
        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator()
          const gain = ctx.createGain()
          osc.type = 'square'
          osc.connect(gain)
          gain.connect(ctx.destination)
          osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.08)
          gain.gain.setValueAtTime(0.04, ctx.currentTime + i * 0.08)
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.08 + 0.1)
          osc.start(ctx.currentTime + i * 0.08)
          osc.stop(ctx.currentTime + i * 0.08 + 0.1)
        })
        return
      }

      if (type === 'powerup') {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'sawtooth'
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.frequency.setValueAtTime(200, ctx.currentTime)
        osc.frequency.exponentialRampToValueAtTime(1800, ctx.currentTime + 0.5)
        gain.gain.setValueAtTime(0.03, ctx.currentTime)
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5)
        osc.start(ctx.currentTime)
        osc.stop(ctx.currentTime + 0.5)
        return
      }

      if (type === 'scan') {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = 'sine'
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.frequency.setValueAtTime(800, ctx.currentTime)
        osc.frequency.linearRampToValueAtTime(1600, ctx.currentTime + 0.15)
        gain.gain.setValueAtTime(0.03, ctx.currentTime)
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2)
        osc.start(ctx.currentTime)
        osc.stop(ctx.currentTime + 0.2)
        return
      }

      if (type === 'restored') {
        playRestored(ctx)
        return
      }

      if (type === 'click') {
        playClick(ctx)
        return
      }

      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain)
      gain.connect(ctx.destination)

      const freq = type === 'success' ? 880 : type === 'alert' ? 660 : 440
      const duration = type === 'success' ? 0.12 : 0.2

      osc.frequency.setValueAtTime(freq, ctx.currentTime)
      osc.frequency.exponentialRampToValueAtTime(freq * 1.5, ctx.currentTime + duration)
      gain.gain.setValueAtTime(0.06, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)
      osc.start(ctx.currentTime)
      osc.stop(ctx.currentTime + duration)
    } catch {
      // audio not available
    }
  }, [])

  return play
}
