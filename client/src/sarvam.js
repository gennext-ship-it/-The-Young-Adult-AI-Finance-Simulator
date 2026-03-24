// ── Sarvam AI — direct browser calls (works on Vercel, no backend needed) ──
//
// Priority:
//   1. Sarvam TTS via direct API call (browser → api.sarvam.ai)
//      - If text is English, translate EN→HI first, then TTS with hi-IN voice
//      - If text already has Devanagari, TTS directly
//   2. Fallback: Web Speech API (offline / no API key)
//      - Uses en-IN voice for English text so it's actually intelligible
//      - Uses hi-IN voice only for Devanagari text

const SARVAM_KEY        = import.meta.env.VITE_SARVAM_API_KEY || ''
const SARVAM_TTS_URL    = 'https://api.sarvam.ai/text-to-speech'
const SARVAM_TRANS_URL  = 'https://api.sarvam.ai/translate'

/** Returns true if text contains Devanagari (already Hindi) */
function isDevanagari(text) {
  return /[\u0900-\u097F]/.test(text)
}

/**
 * Speak text aloud in Hindi.
 *
 * @param {string} text   - Text to speak (English or Hindi)
 * @param {'hi-IN'|'en-IN'} lang - Preferred output language (default hi-IN)
 */
export async function speak(text, lang = 'hi-IN') {
  const alreadyHindi = isDevanagari(text)

  // ── Path 1: Sarvam direct API ──────────────────────────────
  if (SARVAM_KEY) {
    try {
      // Step 1: translate EN→HI if needed
      let speakText = text
      if (!alreadyHindi && lang === 'hi-IN') {
        try {
          const tRes = await fetch(SARVAM_TRANS_URL, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'api-subscription-key': SARVAM_KEY,
            },
            body: JSON.stringify({
              input: text,
              source_language_code: 'en-IN',
              target_language_code: 'hi-IN',
              speaker_gender: 'Female',
              mode: 'formal',
              model: 'mayura:v1',
              enable_preprocessing: true,
            }),
            signal: AbortSignal.timeout(8000),
          })
          if (tRes.ok) {
            const data = await tRes.json()
            if (data.translated_text) speakText = data.translated_text
          }
        } catch {
          // Translation failed — speak original text with en-IN voice
          lang = 'en-IN'
          speakText = text
        }
      }

      // Step 2: TTS
      const ttsRes = await fetch(SARVAM_TTS_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'api-subscription-key': SARVAM_KEY,
        },
        body: JSON.stringify({
          inputs: [speakText],
          target_language_code: lang,
          speaker: 'anushka',
          pitch: 0,
          pace: 1.0,
          loudness: 1.5,
          speech_sample_rate: 22050,
          enable_preprocessing: true,
          model: 'bulbul:v2',
        }),
        signal: AbortSignal.timeout(12000),
      })

      if (!ttsRes.ok) throw new Error(`tts-${ttsRes.status}`)
      const data = await ttsRes.json()
      const audio_b64 = data?.audios?.[0]
      if (!audio_b64) throw new Error('no-audio')

      // Decode base64 WAV → play
      const bytes = Uint8Array.from(atob(audio_b64), c => c.charCodeAt(0))
      const blob  = new Blob([bytes], { type: 'audio/wav' })
      const url   = URL.createObjectURL(blob)
      const audio = new Audio(url)
      return new Promise((resolve) => {
        audio.onended = () => { URL.revokeObjectURL(url); resolve() }
        audio.onerror = () => { URL.revokeObjectURL(url); resolve() }
        audio.play().catch(resolve)
      })

    } catch (err) {
      console.warn('[sarvam] TTS failed, falling back to Web Speech:', err?.message)
    }
  }

  // ── Path 2: Web Speech API fallback ───────────────────────
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel()
    return new Promise((resolve) => {
      const utt   = new SpeechSynthesisUtterance(text)
      // Use hi-IN only for actual Hindi text — English text needs en-IN to be intelligible
      utt.lang    = alreadyHindi ? 'hi-IN' : 'en-IN'
      utt.rate    = 0.88
      utt.pitch   = 1.0
      utt.onend   = resolve
      utt.onerror = resolve
      window.speechSynthesis.speak(utt)
    })
  }
}

/**
 * Translate text via Sarvam AI.
 * Returns original text if API key missing or request fails.
 */
export async function translate(text, from = 'en-IN', to = 'hi-IN') {
  if (!SARVAM_KEY) return text
  try {
    const res = await fetch(SARVAM_TRANS_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-subscription-key': SARVAM_KEY,
      },
      body: JSON.stringify({
        input: text,
        source_language_code: from,
        target_language_code: to,
        speaker_gender: 'Female',
        mode: 'formal',
        model: 'mayura:v1',
        enable_preprocessing: true,
      }),
      signal: AbortSignal.timeout(8000),
    })
    if (!res.ok) return text
    const data = await res.json()
    return data.translated_text || text
  } catch {
    return text
  }
}
