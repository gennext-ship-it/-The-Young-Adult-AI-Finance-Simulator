// Offline bundle loader + checksum verifier
// Uses crypto.subtle (available in all modern browsers + service workers)

/**
 * Recompute SHA-256 of a bundle object with checksum field set to "".
 * Returns hex string.
 */
export async function verifyOfflineBundle(bundle) {
  try {
    const { checksum, ...rest } = bundle
    const withEmpty = JSON.stringify({ ...rest, checksum: '' })
    const hashBuffer = await crypto.subtle.digest(
      'SHA-256',
      new TextEncoder().encode(withEmpty)
    )
    const computed = Array.from(new Uint8Array(hashBuffer))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('')
    return computed === checksum
  } catch {
    return false
  }
}

/**
 * Load and verify the offline bundle from cache/network.
 * Returns the bundle object on success, null on failure.
 */
export async function loadOfflineBundle() {
  try {
    const res = await fetch('/offline-bundle.json')
    if (!res.ok) return null
    const bundle = await res.json()

    const valid = await verifyOfflineBundle(bundle)
    if (valid) return bundle

    // Checksum mismatch — refetch fresh copy
    console.warn('[offline-bundle] checksum mismatch — refetching')
    try {
      const fresh = await fetch('/offline-bundle.json?bust=' + Date.now())
      if (!fresh.ok) return null
      const freshBundle = await fresh.json()
      const freshValid = await verifyOfflineBundle(freshBundle)
      return freshValid ? freshBundle : null
    } catch {
      // Network unavailable — fall back to hardcoded constants (caller handles null)
      return null
    }
  } catch {
    return null
  }
}
