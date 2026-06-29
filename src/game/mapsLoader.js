import { GOOGLE_MAPS_API_KEY } from '../config.js'

// Loads the Google Maps JavaScript API exactly once and resolves when ready.
// Returns a promise that resolves to the global `google` namespace, or rejects
// if the script fails to load (e.g. bad key, offline).

let loaderPromise = null

export function loadGoogleMaps() {
  if (typeof window !== 'undefined' && window.google && window.google.maps) {
    return Promise.resolve(window.google)
  }
  if (loaderPromise) return loaderPromise

  loaderPromise = new Promise((resolve, reject) => {
    if (!GOOGLE_MAPS_API_KEY) {
      reject(new Error('No Google Maps API key configured.'))
      return
    }

    const callbackName = '__geowalker_maps_ready__'
    window[callbackName] = () => {
      resolve(window.google)
      delete window[callbackName]
    }

    const script = document.createElement('script')
    const params = new URLSearchParams({
      key: GOOGLE_MAPS_API_KEY,
      v: 'weekly',
      loading: 'async',
      callback: callbackName,
    })
    script.src = `https://maps.googleapis.com/maps/api/js?${params.toString()}`
    script.async = true
    script.defer = true
    script.onerror = () => reject(new Error('Failed to load Google Maps script.'))
    document.head.appendChild(script)
  })

  return loaderPromise
}
