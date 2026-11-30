const KEY = 'nahra-intro'

/** True once per session. Writes the flag, so call it exactly once per page load. */
export function shouldPlayIntro({ reduced, storage }) {
  if (reduced || !storage) return false
  try {
    if (storage.getItem(KEY) === '1') return false
    storage.setItem(KEY, '1')
    return true
  } catch {
    return false
  }
}
