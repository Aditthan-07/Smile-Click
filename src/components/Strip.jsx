import { useCallback } from 'react'
import html2canvas from 'html2canvas'
import { motion } from 'framer-motion'
import { getMoodFilter } from '../hooks/usePhotoSequence'
import './Strip.css'

const today = () =>
  new Date().toLocaleDateString('en-IN', {
    day: 'numeric', month: 'long', year: 'numeric',
  })

const Strip = ({ photos, onReshoot }) => {
  const handleDownload = useCallback(async () => {
    const el = document.getElementById('sc-strip')
    if (!el) return
    const canvas = await html2canvas(el, { useCORS: true, scale: 2 })
    const link = document.createElement('a')
    link.href = canvas.toDataURL('image/jpeg', 0.92)
    link.download = `smileclick-${Date.now()}.jpg`
    link.click()
  }, [])

  return (
    <div className="strip-page">
      <p className="strip-page__label">Your strip is ready!</p>

      <motion.div
        id="sc-strip"
        className="strip"
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      >
        <div className="strip__header">
          <span className="strip__wordmark">SmileClick</span>
        </div>

        <div className="strip__frames">
          {photos.map((photo, i) => (
            <motion.div
              key={i}
              className="strip__frame"
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.12, duration: 0.35 }}
            >
              <img
                src={photo.src}
                alt={`Snap ${i + 1}`}
                className="strip__img"
                style={{ filter: getMoodFilter(photo.mood) }}
              />
            </motion.div>
          ))}
        </div>

        <div className="strip__footer">
          <span className="strip__date">{today()}</span>
          <span className="strip__mood">
            {photos[0]?.mood ?? ''} mood
          </span>
        </div>
      </motion.div>

      <div className="strip-page__actions">
        <button className="action-btn action-btn--ghost" onClick={onReshoot}>
          Reshoot
        </button>
        <motion.button
          className="action-btn action-btn--primary"
          onClick={handleDownload}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
        >
          Download Strip
        </motion.button>
      </div>
    </div>
  )
}

export default Strip
