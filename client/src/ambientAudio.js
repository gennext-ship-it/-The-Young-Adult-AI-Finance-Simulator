// Ambient audio feedback — Web Audio API tone synthesis
// No audio files needed — all tones synthesised in-browser
// AudioContext initialised on first user gesture (Chrome autoplay policy)

let audioCtx = null

// Initialise AudioContext on first user gesture
function initAudioCtx() {
  if (audioCtx) return
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)()
  } catch {}
}

const gestureHandler = () => {
  initAudioCtx()
  document.removeEventListener('click', gestureHandler)
  document.removeEventListener('touchstart', gestureHandler)
}
document.addEventListener('click', gestureHandler, { once: true })
document.addEventListener('touchstart', gestureHandler, { once: true })

/**
 * Play a single synthesised tone.
 * @param {number} freq - Frequency in Hz
 * @param {'sine'|'sawtooth'|'square'|'triangle'} type - Oscillator waveform
 * @param {number} duration - Duration in seconds
 * @param {number} startOffset - Start offset in seconds from now
 */
function playTone(freq, type, duration, startOffset = 0) {
  if (!audioCtx) return
  try {
    const osc  = audioCtx.createOscillator()
    const gain = audioCtx.createGain()
    osc.connect(gain)
    gain.connect(audioCtx.destination)

    osc.type = type
    osc.frequency.value = freq

    const now = audioCtx.currentTime + startOffset
    // Gain envelope: ramp up over 10ms, ramp down over remaining duration
    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(0.3, now + 0.01)
    gain.gain.linearRampToValueAtTime(0, now + duration)

    osc.start(now)
    osc.stop(now + duration)
  } catch {}
}

/**
 * Play an ambient tone by type.
 * @param {'correct'|'wrong'|'fanfare'} type
 */
export function playAmbientTone(type) {
  if (!audioCtx) return // gesture not yet received

  if (type === 'correct') {
    playTone(440, 'sine', 0.3)
  } else if (type === 'wrong') {
    playTone(180, 'sawtooth', 0.4)
  } else if (type === 'fanfare') {
    // Three ascending tones: C5, E5, G5
    playTone(523, 'sine', 0.2, 0)
    playTone(659, 'sine', 0.2, 0.2)
    playTone(784, 'sine', 0.2, 0.4)
  }
}
