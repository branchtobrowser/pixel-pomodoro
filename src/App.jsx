import { useEffect, useRef, useState } from 'react'
import { addSeconds, format } from 'date-fns'

const MODES = {
  focus: { minutes: 25, label: 'Focus', emoji: '🍅' },
  break: { minutes: 5, label: 'Break', emoji: '🌿' },
}

export default function App() {
  const [mode, setMode] = useState('focus')
  const [secondsLeft, setSecondsLeft] = useState(MODES.focus.minutes * 60)
  const [running, setRunning] = useState(false)
  const [sessions, setSessions] = useState(0)
  const timer = useRef(null)

  const total = MODES[mode].minutes * 60
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0')
  const ss = String(secondsLeft % 60).padStart(2, '0')
  const endsAt = format(addSeconds(new Date(), secondsLeft), 'h:mm aa')
  const today = format(new Date(), 'EEEE, MMMM d')

  useEffect(() => {
    if (!running) return
    timer.current = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000)
    return () => clearInterval(timer.current)
  }, [running])

  useEffect(() => {
    if (secondsLeft === 0 && running) {
      setRunning(false)
      if (mode === 'focus') setSessions((n) => n + 1)
      const next = mode === 'focus' ? 'break' : 'focus'
      setMode(next)
      setSecondsLeft(MODES[next].minutes * 60)
    }
  }, [secondsLeft, running, mode])

  const switchMode = (m) => {
    setRunning(false)
    setMode(m)
    setSecondsLeft(MODES[m].minutes * 60)
  }

  return (
    <main className="wrap">
      <div className="card">
        <div className="tomato" aria-hidden="true">{MODES[mode].emoji}</div>
        <h1>Pixel Pomodoro</h1>
        <p className="sub">A tiny focus timer. {today}.</p>
        <div className="tabs">
          {Object.entries(MODES).map(([key, m]) => (
            <button key={key} className={key === mode ? 'tab active' : 'tab'} onClick={() => switchMode(key)}>
              {m.label} · {m.minutes}m
            </button>
          ))}
        </div>
        <div className="clock">{mm}:{ss}</div>
        <div className="bar"><div className="fill" style={{ width: `${((total - secondsLeft) / total) * 100}%` }} /></div>
        <p className="ends">{running ? `${MODES[mode].label} until ${endsAt}` : secondsLeft === total ? `Ready when you are — ends ${endsAt} if you start now` : `Paused — would end ${endsAt}`}</p>
        <div className="controls">
          <button className="primary" onClick={() => setRunning((r) => !r)}>{running ? 'Pause' : 'Start'}</button>
          <button onClick={() => { setRunning(false); setSecondsLeft(total) }}>Reset</button>
        </div>
        <p className="sessions">🍅 Focus sessions completed today: {sessions}</p>
        <footer>Built with Vite + React + date-fns · Demo shipped by BranchToBrowser</footer>
      </div>
    </main>
  )
}
