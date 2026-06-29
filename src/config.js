// ============================================================================
//  GeoWalker configuration
// ----------------------------------------------------------------------------
//  To play with REAL Google Street View panoramas:
//    1. Get a key from https://console.cloud.google.com/google/maps-apis
//    2. Enable "Maps JavaScript API" (Street View is included).
//    3. Either:
//         a) create a `.env.local` file with:  VITE_GOOGLE_MAPS_KEY=your_key_here
//       or
//         b) paste it directly into GOOGLE_MAPS_API_KEY below.
//
//  If no key is found, GeoWalker automatically runs in SIMULATED mode using a
//  hand-built 360° panorama engine — the full game is playable without a key.
// ============================================================================

const ENV_KEY =
  typeof import.meta !== 'undefined' && import.meta.env
    ? import.meta.env.VITE_GOOGLE_MAPS_KEY
    : undefined

// You may hard-code a key here instead of using .env.local (not recommended for
// committed code, but convenient for a quick local try).
const INLINE_KEY = ''

export const GOOGLE_MAPS_API_KEY = (ENV_KEY || INLINE_KEY || '').trim()

export const HAS_REAL_STREETVIEW = GOOGLE_MAPS_API_KEY.length > 0

// Force simulated mode even if a key exists (handy for development/testing).
// Can also be toggled via the VITE_FORCE_SIMULATED env var.
const ENV_FORCE_SIM =
  typeof import.meta !== 'undefined' && import.meta.env
    ? String(import.meta.env.VITE_FORCE_SIMULATED).toLowerCase() === 'true'
    : false

export const FORCE_SIMULATED = ENV_FORCE_SIM

export const USE_REAL_STREETVIEW = HAS_REAL_STREETVIEW && !FORCE_SIMULATED
