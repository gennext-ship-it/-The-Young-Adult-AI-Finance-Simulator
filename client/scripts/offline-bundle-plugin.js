// Vite plugin — generates /offline-bundle.json at build time
// Contains all scenario data + i18n strings with SHA-256 checksum
// Only runs during `vite build`, not `vite dev`

import { createHash } from 'crypto'
import { writeFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))

export default function offlineBundlePlugin() {
  return {
    name: 'vite-plugin-offline-bundle',
    apply: 'build', // only runs during build

    async generateBundle() {
      try {
        // Dynamically import source data modules
        const { SCENARIOS } = await import('../src/components/Simulation.jsx').catch(() => ({ SCENARIOS: {} }))
        const { ARENA_QUESTIONS } = await import('../src/components/FinanceArena.jsx').catch(() => ({ ARENA_QUESTIONS: [] }))
        const { MOUNTAIN_LEVELS, WEATHER_EVENTS } = await import('../src/data/mountainData.js').catch(() => ({ MOUNTAIN_LEVELS: [], WEATHER_EVENTS: [] }))
        const { STRINGS } = await import('../src/i18n.js').catch(() => ({ STRINGS: {} }))

        const bundle = {
          version: process.env.VITE_APP_VERSION || '1.0.0',
          checksum: '',
          generatedAt: new Date().toISOString(),
          scenarios: SCENARIOS || {},
          arenaQuestions: ARENA_QUESTIONS || [],
          mountainLevels: MOUNTAIN_LEVELS || [],
          weatherEvents: WEATHER_EVENTS || [],
          strings: STRINGS || {},
        }

        // Compute SHA-256 with checksum field empty
        const content = JSON.stringify(bundle)
        const hash = createHash('sha256').update(content).digest('hex')
        bundle.checksum = hash

        const outPath = resolve(__dirname, '../public/offline-bundle.json')
        writeFileSync(outPath, JSON.stringify(bundle))
        console.log(`[offline-bundle] Generated ${outPath} (checksum: ${hash.slice(0, 8)}...)`)
      } catch (err) {
        console.warn('[offline-bundle] Plugin failed — bundle not generated:', err.message)
      }
    },
  }
}
