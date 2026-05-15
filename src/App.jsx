import { useState, useRef } from 'react'
import StartScreen from './components/StartScreen'
import RecordingScreen from './components/RecordingScreen'
import ProcessingScreen from './components/ProcessingScreen'
import ResultScreen from './components/ResultScreen'
import './App.css'

const SCREEN = {
  START: 'start',
  RECORDING: 'recording',
  PROCESSING: 'processing',
  RESULT: 'result',
  ERROR: 'error',
}

// Float32 PCM → WAV Blob 변환 (Clova Speech는 WAV 지원)
function pcmToWavBlob(samples, sampleRate) {
  const numChannels = 1
  const bitsPerSample = 16
  const dataSize = samples.length * 2
  const buffer = new ArrayBuffer(44 + dataSize)
  const view = new DataView(buffer)

  const writeStr = (off, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i))
  }

  writeStr(0, 'RIFF')
  view.setUint32(4, 36 + dataSize, true)
  writeStr(8, 'WAVE')
  writeStr(12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, numChannels, true)
  view.setUint32(24, sampleRate, true)
  view.setUint32(28, (sampleRate * numChannels * bitsPerSample) / 8, true)
  view.setUint16(32, (numChannels * bitsPerSample) / 8, true)
  view.setUint16(34, bitsPerSample, true)
  writeStr(36, 'data')
  view.setUint32(40, dataSize, true)

  const output = new Int16Array(buffer, 44, samples.length)
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]))
    output[i] = s < 0 ? s * 0x8000 : s * 0x7fff
  }

  return new Blob([buffer], { type: 'audio/wav' })
}

export default function App() {
  const [screen, setScreen] = useState(SCREEN.START)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const streamRef = useRef(null)
  const audioContextRef = useRef(null)
  const processorRef = useRef(null)
  const sourceRef = useRef(null)
  const pcmChunksRef = useRef([])

  const handleStart = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream

      // Web Audio API로 16kHz PCM 캡처 → WAV 변환
      const audioContext = new AudioContext({ sampleRate: 16000 })
      audioContextRef.current = audioContext
      pcmChunksRef.current = []

      const source = audioContext.createMediaStreamSource(stream)
      sourceRef.current = source

      const processor = audioContext.createScriptProcessor(4096, 1, 1)
      processorRef.current = processor

      processor.onaudioprocess = (e) => {
        pcmChunksRef.current.push(new Float32Array(e.inputBuffer.getChannelData(0)))
      }

      source.connect(processor)
      processor.connect(audioContext.destination)

      setScreen(SCREEN.RECORDING)
    } catch (err) {
      setError('마이크 접근 권한이 필요합니다. 브라우저 설정에서 허용해주세요.')
      setScreen(SCREEN.ERROR)
    }
  }

  const handleStop = async () => {
    setScreen(SCREEN.PROCESSING)

    // 녹음 중지 및 PCM 합치기
    processorRef.current?.disconnect()
    sourceRef.current?.disconnect()
    streamRef.current?.getTracks().forEach((t) => t.stop())

    const chunks = pcmChunksRef.current
    const totalLength = chunks.reduce((sum, c) => sum + c.length, 0)
    const combined = new Float32Array(totalLength)
    let offset = 0
    for (const chunk of chunks) {
      combined.set(chunk, offset)
      offset += chunk.length
    }

    const sampleRate = audioContextRef.current?.sampleRate || 16000
    await audioContextRef.current?.close()

    const wavBlob = pcmToWavBlob(combined, sampleRate)

    try {
      const formData = new FormData()
      formData.append('audio', wavBlob, 'recording.wav')

      const apiBase = import.meta.env.VITE_API_URL || ''
      const res = await fetch(`${apiBase}/api/process`, { method: 'POST', body: formData })
      const data = await res.json()

      if (!res.ok) throw new Error(data.error || '처리 중 오류가 발생했습니다.')

      setResult(data)
      setScreen(SCREEN.RESULT)
    } catch (err) {
      setError(err.message)
      setScreen(SCREEN.ERROR)
    }
  }

  const handleReset = () => {
    setResult(null)
    setError('')
    setScreen(SCREEN.START)
  }

  return (
    <div className="app">
      <div className="phone-frame">
        {screen === SCREEN.START && <StartScreen onStart={handleStart} />}
        {screen === SCREEN.RECORDING && <RecordingScreen onStop={handleStop} />}
        {screen === SCREEN.PROCESSING && <ProcessingScreen />}
        {screen === SCREEN.RESULT && <ResultScreen result={result} onReset={handleReset} />}
        {screen === SCREEN.ERROR && (
          <div className="screen error-screen">
            <div className="error-icon">⚠️</div>
            <h2 className="error-title">오류가 발생했습니다</h2>
            <p className="error-message">{error}</p>
            <button className="btn btn-secondary" onClick={handleReset}>
              다시 시도하기
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
