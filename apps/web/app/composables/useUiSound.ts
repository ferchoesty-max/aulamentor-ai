const SOUND_STORAGE_KEY = 'am_sound_enabled'

let audioCtx: AudioContext | null = null

const getAudioContext = (): AudioContext | null => {
  if (typeof window === 'undefined') return null
  try {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    if (!audioCtx) audioCtx = new Ctor()
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume()
    }
    return audioCtx
  } catch {
    return null
  }
}

export const useUiSound = () => {
  const enabled = useState<boolean>('am_sound_enabled', () => true)
  const hydrated = useState<boolean>('am_sound_hydrated', () => false)

  if (typeof window !== 'undefined' && !hydrated.value) {
    hydrated.value = true
    try {
      const saved = localStorage.getItem(SOUND_STORAGE_KEY)
      if (saved !== null) enabled.value = saved === 'true'
    } catch {
      // Ignore storage access failures
    }
  }

  const tone = (
    freqStart: number,
    freqEnd: number,
    durationSec: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.05,
    delaySec = 0
  ) => {
    if (!enabled.value) return
    const ctx = getAudioContext()
    if (!ctx) return

    try {
      const start = ctx.currentTime + delaySec
      const end = start + durationSec
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()

      osc.type = type
      osc.frequency.setValueAtTime(freqStart, start)
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), end)
      }

      gain.gain.setValueAtTime(0.0001, start)
      gain.gain.linearRampToValueAtTime(gainPeak, start + 0.008)
      gain.gain.exponentialRampToValueAtTime(0.0001, end)

      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(start)
      osc.stop(end + 0.01)
    } catch {
      // Ignore audio scheduling failures
    }
  }

  const playClick = () => {
    tone(620, 440, 0.045, 'sine', 0.045)
  }

  const playPop = () => {
    tone(420, 700, 0.055, 'sine', 0.05)
  }

  const playSuccess = () => {
    tone(523.25, 523.25, 0.08, 'sine', 0.05, 0)
    tone(659.25, 659.25, 0.09, 'sine', 0.055, 0.065)
    tone(783.99, 880, 0.14, 'sine', 0.06, 0.13)
  }

  const playNotify = () => {
    tone(880, 880, 0.07, 'sine', 0.045, 0)
    tone(1174.66, 1174.66, 0.12, 'sine', 0.05, 0.06)
  }

  const playError = () => {
    tone(220, 175, 0.09, 'triangle', 0.065, 0)
    tone(185, 145, 0.11, 'triangle', 0.06, 0.08)
  }

  const playLogout = () => {
    tone(587.33, 523.25, 0.08, 'sine', 0.045, 0)
    tone(440, 392, 0.13, 'sine', 0.04, 0.07)
  }

  const toggleSound = () => {
    enabled.value = !enabled.value
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(SOUND_STORAGE_KEY, String(enabled.value))
      } catch {
        // Ignore storage write failures
      }
    }
    if (enabled.value) playClick()
  }

  return {
    soundEnabled: enabled,
    toggleSound,
    playClick,
    playPop,
    playSuccess,
    playNotify,
    playError,
    playLogout
  }
}
