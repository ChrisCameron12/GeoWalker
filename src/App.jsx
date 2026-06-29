import { GameProvider, useGame } from './game/gameState.jsx'
import StartScreen from './components/StartScreen.jsx'
import GameView from './components/GameView.jsx'
import WinScreen from './components/WinScreen.jsx'

function Router() {
  const { state } = useGame()
  if (state.phase === 'start') return <StartScreen />
  if (state.phase === 'won') return <WinScreen />
  return <GameView />
}

export default function App() {
  return (
    <GameProvider>
      <Router />
    </GameProvider>
  )
}
