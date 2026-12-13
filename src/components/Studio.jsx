import { useRef, useState, useCallback, useEffect } from 'react'
import Webcam from 'react-webcam'
import { motion, AnimatePresence } from 'framer-motion'
import { usePhotoSequence, MOOD_NAMES, MOOD_SWATCHES, getMoodFilter } from '../hooks/usePhotoSequence'
import { playBeep, playShutter } from '../utils/audio'
import Strip from './Strip'
import './Studio.css'

const VIDEO_CONSTRAINTS = {
  width: { ideal: 1280 },
  height: { ideal: 720 },
  facingMode: 'user',
}

const Studio = ({ onExit }) => {
  const webcamRef = useRef(null)
  const flashTimerRef = useRef(null)
  const [camStatus, setCamStatus] = useState('pending') // pending | ready | denied | error
  const [camError, setCamError] = useState('')
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [isFlashing, setIsFlashing] = useState(false)
  const [facingMode, setFacingMode] = useState('user')
  const [shotCount, setShotCount] = useState(3)

  const handleCamReady = useCallback(() => setCamStatus('ready'), [])

  const handleCamError = useCallback((err) => {
    const msg = err?.message ?? String(err)
    if (msg.toLowerCase().includes('permission') || msg.toLowerCase().includes('notallowed')) {
      setCamStatus('denied')
    } else {
      setCamStatus('error')
      setCamError(msg)
    }
  }, [])

  const toggleFacingMode = useCallback(() => {
    setCamStatus('pending')
    setFacingMode((prev) => (prev === 'user' ? 'environment' : 'user'))
  }, [])

  const {
    photos, countdown, isCapturing, isDone,
    activeMood, setActiveMood,
    startSequence, reset,
  } = usePhotoSequence(webcamRef)

  const handleTick = useCallback((label) => {
    if (!soundEnabled) return
    if (label === '😄') {
      playBeep(880, 0.12, 'triangle')
    } else {
      playBeep(540, 0.08, 'sine')
    }
  }, [soundEnabled])

  const handleSnap = useCallback(() => {
    if (soundEnabled) {
      playShutter()
    }
    setIsFlashing(true)
    if (flashTimerRef.current) clearTimeout(flashTimerRef.current)
    flashTimerRef.current = setTimeout(() => {
      setIsFlashing(false)
      flashTimerRef.current = null
    }, 260)
  }, [soundEnabled])

  useEffect(() => () => {
    if (flashTimerRef.current) clearTimeout(flashTimerRef.current)
  }, [])

  const handleStartShooting = useCallback(() => {
    startSequence({
      onTick: handleTick,
      onSnap: handleSnap,
      shotCount,
    })
  }, [startSequence, handleTick, handleSnap, shotCount])

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return

      if (e.code === 'Space' && !isCapturing && !isDone && camStatus === 'ready') {
        e.preventDefault()
        handleStartShooting()
      } else if ((e.key === 'm' || e.key === 'M') && !isCapturing) {
        e.preventDefault()
        const currentIndex = MOOD_NAMES.indexOf(activeMood)
        const nextIndex = (currentIndex + 1) % MOOD_NAMES.length
        setActiveMood(MOOD_NAMES[nextIndex])
      } else if (e.key === 'Escape') {
        onExit()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isCapturing, isDone, camStatus, activeMood, setActiveMood, handleStartShooting, onExit])

  return (
    <div className="studio">
      <header className="studio__header">
        <button className="studio__back" onClick={onExit} aria-label="Back to home">
          ← Back
        </button>
        <div className="wordmark wordmark--sm">
          <span className="wordmark__smile">Smile</span>
          <span className="wordmark__click">Click</span>
        </div>
        <button
          className="studio__sound-btn"
          onClick={() => setSoundEnabled((prev) => !prev)}
          aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          title={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
        >
          {soundEnabled ? '🔊 Sound' : '🔇 Muted'}
        </button>
      </header>

      <AnimatePresence mode="wait">
        {!isDone ? (
          <motion.div
            key="capture"
            className="studio__capture"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.4 }}
          >
            <div className="viewfinder">
              {camStatus === 'denied' && (
                <div className="cam-error">
                  <span className="cam-error__icon">🚫</span>
                  <p className="cam-error__title">Camera access denied</p>
                  <p className="cam-error__body">
                    Open your browser's site settings, allow camera access
                    for this page, then refresh.
                  </p>
                </div>
              )}
              {camStatus === 'error' && (
                <div className="cam-error">
                  <span className="cam-error__icon">⚠️</span>
                  <p className="cam-error__title">Camera unavailable</p>
                  <p className="cam-error__body">
                    {camError || 'Could not access your camera. Make sure no other app is using it, then refresh.'}
                  </p>
                </div>
              )}
              {camStatus === 'pending' && (
                <div className="cam-error">
                  <span className="cam-error__icon cam-error__icon--spin">◌</span>
                  <p className="cam-error__title">Waiting for camera…</p>
                  <p className="cam-error__body">
                    Allow camera access when your browser asks.
                  </p>
                </div>
              )}

              <div
                className="viewfinder__feed"
                style={{
                  filter: getMoodFilter(activeMood),
                  opacity: camStatus === 'ready' ? 1 : 0,
                  pointerEvents: camStatus === 'ready' ? 'auto' : 'none',
                }}
              >
                <Webcam
                  ref={webcamRef}
                  audio={false}
                  screenshotFormat="image/jpeg"
                  className="viewfinder__video"
                  mirrored={facingMode === 'user'}
                  videoConstraints={{ ...VIDEO_CONSTRAINTS, facingMode }}
                  onUserMedia={handleCamReady}
                  onUserMediaError={handleCamError}
                />
              </div>

              {isFlashing && <div className="viewfinder__flash" aria-hidden="true" />}

              <button
                className="viewfinder__flip-btn"
                onClick={toggleFacingMode}
                disabled={isCapturing}
                title="Switch Camera (Front/Rear)"
                aria-label="Switch Camera"
              >
                🔄 Flip
              </button>

              <AnimatePresence>
                {countdown && (
                  <motion.div
                    key={countdown}
                    className="viewfinder__countdown"
                    initial={{ scale: 1.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.7, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                  >
                    {countdown}
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="viewfinder__corners" aria-hidden="true">
                <span /><span /><span /><span />
              </div>
            </div>

            <div className="shot-bar">
              <span className="shot-bar__label">Photos</span>
              <div className="shot-bar__pills">
                {[1, 3, 4].map((count) => (
                  <button
                    key={count}
                    type="button"
                    aria-pressed={shotCount === count}
                    className={`shot-pill ${shotCount === count ? 'shot-pill--active' : ''}`}
                    onClick={() => setShotCount(count)}
                    disabled={isCapturing}
                  >
                    {count} {count === 1 ? 'Shot' : 'Shots'}
                  </button>
                ))}
              </div>
            </div>

            <div className="mood-bar">
              <span className="mood-bar__label">Mood</span>
              <div className="mood-bar__pills">
                {MOOD_NAMES.map((mood) => (
                  <button
                    key={mood}
                    type="button"
                    aria-pressed={activeMood === mood}
                    className={`mood-pill ${activeMood === mood ? 'mood-pill--active' : ''}`}
                    onClick={() => setActiveMood(mood)}
                    disabled={isCapturing}
                  >
                    <span
                      className="mood-pill__dot"
                      style={{ backgroundColor: MOOD_SWATCHES[mood] }}
                      aria-hidden="true"
                    />
                    {mood}
                  </button>
                ))}
              </div>
            </div>

            <motion.button
              className="shoot-btn"
              onClick={handleStartShooting}
              disabled={isCapturing || camStatus !== 'ready'}
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 380, damping: 18 }}
            >
              {isCapturing ? (
                <span className="shoot-btn__label">Shooting…</span>
              ) : camStatus !== 'ready' ? (
                <span className="shoot-btn__label">Waiting for camera…</span>
              ) : (
                <>
                  <span className="shoot-btn__icon">●</span>
                  <span className="shoot-btn__label">Take {shotCount} {shotCount === 1 ? 'Shot' : 'Shots'}</span>
                </>
              )}
            </motion.button>

            {isCapturing ? (
              <p className="studio__hint">
                Hold still — {shotCount} {shotCount === 1 ? 'snap' : 'snaps'} with a countdown each!
              </p>
            ) : (
              <p className="studio__shortcuts-hint" aria-hidden="true">
                <kbd>Space</kbd> Shoot &middot; <kbd>M</kbd> Mood &middot; <kbd>Esc</kbd> Exit
              </p>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
          >
            <Strip photos={photos} onReshoot={reset} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default Studio
