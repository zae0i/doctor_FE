import { useState, useEffect } from 'react'

const MAX_SECONDS = 600 // 10분

export default function RecordingScreen({ onStop }) {
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setSeconds((s) => {
        if (s + 1 >= MAX_SECONDS) {
          clearInterval(interval)
          onStop()
          return s
        }
        return s + 1
      })
    }, 1000)
    return () => clearInterval(interval)
  }, [onStop])

  const formatTime = (s) => {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
  }

  return (
    <div className="screen recording-screen">
      <div className="recording-header">
        <div className="pulse-dot" />
        <span className="recording-label">녹음 중</span>
      </div>

      <div className="timer">{formatTime(seconds)}</div>

      <div className="recording-wave">
        {[...Array(7)].map((_, i) => (
          <div key={i} className="wave-bar" />
        ))}
      </div>

      <p className="recording-hint">
        의사 선생님 말씀이<br />자동으로 기록되고 있습니다
      </p>

      <p className="max-time-hint">최대 10분까지 녹음됩니다</p>

      <button className="btn btn-danger" onClick={onStop}>
        진료 종료
      </button>
    </div>
  )
}
