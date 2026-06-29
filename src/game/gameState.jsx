import { createContext, useContext, useMemo, useReducer } from 'react'
import { GIZA_LEVEL } from '../data/levels.js'

const GameContext = createContext(null)

// Per-level fresh play state. `phase` is layered on by the caller.
function freshState(level) {
  return {
    level,
    phase: 'playing', // 'start' | 'playing' | 'won'
    currentNode: level.startNode, // location the player last travelled to
    currentLatLng: level.nodes[level.startNode].streetView, // roamed position (real mode)
    heading: level.startHeading ?? 70, // current view heading in degrees
    solvedHotspots: [], // hotspot ids
    fragments: [], // {id, name, clue}
    toast: null, // transient message {title, body}
    activeChallenge: null, // hotspot id currently open in modal
    fx: null, // transient compass animation { kind, collected, total, fragmentName }
  }
}

const initialState = { ...freshState(GIZA_LEVEL), phase: 'start' }

function reducer(state, action) {
  switch (action.type) {
    // Preview/choose a level on the start screen.
    case 'SELECT_LEVEL':
      return { ...freshState(action.level), phase: 'start' }

    case 'START':
      return { ...freshState(state.level), phase: 'playing' }

    case 'RESTART':
      return { ...freshState(state.level), phase: 'playing' }

    case 'TO_MENU':
      return { ...freshState(state.level), phase: 'start' }

    case 'SET_HEADING':
      return { ...state, heading: action.heading }

    // Fast-travel to a location (used by the Destinations menu and sim-mode
    // navigation arrows). Resets the roamed position to that location.
    case 'TRAVEL_TO': {
      const target = state.level.nodes[action.node]
      return {
        ...state,
        currentNode: action.node,
        currentLatLng: target.streetView,
      }
    }

    // Continuous position update from free movement in real Street View.
    case 'SET_LATLNG':
      return { ...state, currentLatLng: action.latLng }

    case 'OPEN_CHALLENGE':
      return { ...state, activeChallenge: action.hotspotId }

    case 'CLOSE_CHALLENGE':
      return { ...state, activeChallenge: null }

    case 'SOLVE_HOTSPOT': {
      if (state.solvedHotspots.includes(action.hotspot.id)) {
        return { ...state, activeChallenge: null }
      }
      const fragments = [
        ...state.fragments,
        { ...action.hotspot.fragment, clue: action.hotspot.clue },
      ]
      const total = state.level.fragmentsRequired
      const collected = fragments.length
      return {
        ...state,
        activeChallenge: null,
        solvedHotspots: [...state.solvedHotspots, action.hotspot.id],
        fragments,
        fx: {
          kind: collected >= total ? 'complete' : 'fragment',
          collected,
          total,
          fragmentName: action.hotspot.fragment.name,
        },
        toast: {
          title: 'Clue revealed',
          body: action.hotspot.clue,
        },
      }
    }

    case 'CLEAR_FX':
      return { ...state, fx: null }

    case 'CLEAR_TOAST':
      return { ...state, toast: null }

    case 'SHOW_TOAST':
      return { ...state, toast: action.toast }

    case 'TRY_EXIT': {
      const have = state.fragments.length
      const need = state.level.fragmentsRequired
      if (have >= need) {
        return { ...state, phase: 'won', activeChallenge: null }
      }
      return {
        ...state,
        toast: {
          title: 'The seal holds firm.',
          body: `You need ${need} Compass Fragments to break the seal. You have ${have}.`,
        },
      }
    }

    default:
      return state
  }
}

export function GameProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)
  const value = useMemo(() => ({ state, dispatch }), [state])
  return <GameContext.Provider value={value}>{children}</GameContext.Provider>
}

export function useGame() {
  const ctx = useContext(GameContext)
  if (!ctx) throw new Error('useGame must be used within a GameProvider')
  return ctx
}
