import { useState, useCallback, useEffect, useRef } from 'react'
import html2canvas from 'html2canvas'
import { motion } from 'framer-motion'
import { getMoodFilter } from '../hooks/usePhotoSequence'
import './Strip.css'

const STRIP_THEMES = {
  plum: {
    name: 'Plum Classic',
    headerBg: '#2D1B3D',
    headerColor: '#E8A838',
    frameBg: '#f0ecea',
    footerBg: '#2D1B3D',
    textColor: 'rgba(255,255,255,0.7)',
    accentColor: '#F5D07A',
  },
  cream: {
    name: 'Vintage Cream',
    headerBg: '#F3E8D8',
    headerColor: '#4A2C11',
    frameBg: '#E7DAC5',
    footerBg: '#F3E8D8',
    textColor: '#5C3D2E',
    accentColor: '#8C5A3C',
  },
  noir: {
    name: 'Midnight Noir',
    headerBg: '#121214',
    headerColor: '#F8F9FA',
    frameBg: '#222226',
    footerBg: '#121214',
    textColor: 'rgba(255,255,255,0.65)',
    accentColor: '#E0E0E0',
  },
  blush: {
    name: 'Blush Rose',
    headerBg: '#F5D2CB',
    headerColor: '#4A1D24',
    frameBg: '#EAC2BA',
    footerBg: '#F5D2CB',
    textColor: '#5E2830',
    accentColor: '#8B3847',
  },
  sage: {
    name: 'Sage Modern',
    headerBg: '#26382B',
    headerColor: '#C6D4C0',
    frameBg: '#34493A',
    footerBg: '#26382B',
    textColor: 'rgba(255,255,255,0.7)',
    accentColor: '#A8C2A0',
  },
}

const AVAILABLE_STICKERS = [
  { id: 'sparkles', label: '✨ Sparkles' },
  { id: 'heart', label: '💖 Love' },
  { id: 'peace', label: '✌️ Chill' },
  { id: 'flower', label: '🌸 Bloom' },
  { id: 'star', label: '⭐ Star' },
  { id: 'camera', label: '📸 Snap' },
]

const today = () =>
  new Date().toLocaleDateString('en-IN', {
    day: 'numeric', month: 'long', year: 'numeric',
  })

const Strip = ({ photos, onReshoot }) => {
  const [themeKey, setThemeKey] = useState('plum')
  const [caption, setCaption] = useState('')
  const [selectedStickers, setSelectedStickers] = useState(['sparkles'])
  const [layoutMode, setLayoutMode] = useState('vertical') // 'vertical' | 'grid'

  const theme = STRIP_THEMES[themeKey] || STRIP_THEMES.plum

  const toggleSticker = useCallback((id) => {
    setSelectedStickers((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    )
  }, [])

  const [copyStatus, setCopyStatus] = useState('') // '' | 'copied' | 'unsupported' | 'error'
  const copyTimerRef = useRef(null)

  const scheduleCopyStatusClear = useCallback(() => {
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
    copyTimerRef.current = setTimeout(() => {
      setCopyStatus('')
      copyTimerRef.current = null
    }, 2000)
  }, [])

  useEffect(() => () => {
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
  }, [])

  const handleDownload = useCallback(async () => {
    try {
      const el = document.getElementById('sc-strip')
      if (!el) return
      const canvas = await html2canvas(el, { useCORS: true, scale: 2 })
      const link = document.createElement('a')
      link.href = canvas.toDataURL('image/jpeg', 0.92)
      link.download = `smileclick-${layoutMode}-${Date.now()}.jpg`
      link.click()
    } catch (err) {
      console.debug('Strip download failed', err)
    }
  }, [layoutMode])

  const handleDownloadSingle = useCallback((src, index) => {
    if (!src) return
    const link = document.createElement('a')
    link.href = src
    link.download = `smileclick-snap-${index + 1}-${Date.now()}.jpg`
    link.click()
  }, [])

  const handleCopyImage = useCallback(async () => {
    try {
      const el = document.getElementById('sc-strip')
      if (!el) return
      const canvas = await html2canvas(el, { useCORS: true, scale: 2 })
      canvas.toBlob(async (blob) => {
        if (!blob) {
          setCopyStatus('error')
          scheduleCopyStatusClear()
          return
        }
        if (navigator.clipboard && window.ClipboardItem) {
          try {
            await navigator.clipboard.write([
              new window.ClipboardItem({ 'image/png': blob })
            ])
            setCopyStatus('copied')
            scheduleCopyStatusClear()
          } catch {
            setCopyStatus('error')
            scheduleCopyStatusClear()
          }
        } else {
          setCopyStatus('unsupported')
          scheduleCopyStatusClear()
        }
      }, 'image/png')
    } catch {
      setCopyStatus('error')
      scheduleCopyStatusClear()
    }
  }, [scheduleCopyStatusClear])

  const handleShare = useCallback(async () => {
    try {
      const el = document.getElementById('sc-strip')
      if (!el) return
      const canvas = await html2canvas(el, { useCORS: true, scale: 2 })
      canvas.toBlob(async (blob) => {
        if (!blob) return
        const file = new File([blob], `smileclick-${Date.now()}.png`, { type: 'image/png' })
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({
              files: [file],
              title: 'My SmileClick Photobooth Strip',
              text: 'Look at our photo booth strip from SmileClick! 📸✨',
            })
          } catch (err) {
            if (err?.name !== 'AbortError') {
              handleCopyImage()
            }
          }
        } else {
          handleCopyImage()
        }
      }, 'image/png')
    } catch {
      handleCopyImage()
    }
  }, [handleCopyImage])

  return (
    <div className="strip-page">
      <p className="strip-page__label">Your strip is ready!</p>

      {/* Strip Customization Controls */}
      <div className="strip-customizer">
        <div className="customizer-section">
          <span className="customizer-label">Layout Style</span>
          <div className="layout-pills">
            <button
              type="button"
              aria-pressed={layoutMode === 'vertical'}
              className={`layout-pill ${layoutMode === 'vertical' ? 'layout-pill--active' : ''}`}
              onClick={() => setLayoutMode('vertical')}
            >
              🎞️ Classic Strip
            </button>
            <button
              type="button"
              aria-pressed={layoutMode === 'grid'}
              className={`layout-pill ${layoutMode === 'grid' ? 'layout-pill--active' : ''}`}
              onClick={() => setLayoutMode('grid')}
            >
              🔲 Grid Collage
            </button>
          </div>
        </div>

        <div className="customizer-section">
          <label htmlFor="caption-input" className="customizer-label">Custom Keepsake Note</label>
          <input
            id="caption-input"
            type="text"
            className="customizer-input"
            placeholder="e.g. Best Day Ever! (optional)"
            value={caption}
            maxLength={45}
            onChange={(e) => setCaption(e.target.value)}
          />
        </div>

        <div className="customizer-section">
          <span className="customizer-label">Strip Theme</span>
          <div className="theme-pills">
            {Object.entries(STRIP_THEMES).map(([key, t]) => (
              <button
                key={key}
                type="button"
                aria-pressed={themeKey === key}
                className={`theme-pill ${themeKey === key ? 'theme-pill--active' : ''}`}
                onClick={() => setThemeKey(key)}
              >
                <span className="theme-pill__swatch" style={{ backgroundColor: t.headerBg }} />
                {t.name}
              </button>
            ))}
          </div>
        </div>

        <div className="customizer-section">
          <span className="customizer-label">Decorative Stamps</span>
          <div className="sticker-pills">
            {AVAILABLE_STICKERS.map((st) => (
              <button
                key={st.id}
                type="button"
                aria-pressed={selectedStickers.includes(st.id)}
                className={`sticker-pill ${selectedStickers.includes(st.id) ? 'sticker-pill--active' : ''}`}
                onClick={() => toggleSticker(st.id)}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <motion.div
        id="sc-strip"
        className={`strip strip--${layoutMode}`}
        style={{
          '--strip-header-bg': theme.headerBg,
          '--strip-header-color': theme.headerColor,
          '--strip-frame-bg': theme.frameBg,
          '--strip-footer-bg': theme.footerBg,
          '--strip-text-color': theme.textColor,
          '--strip-accent-color': theme.accentColor,
        }}
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      >
        <div className="strip__header">
          <span className="strip__wordmark">SmileClick</span>
          {selectedStickers.length > 0 && (
            <div className="strip__header-stickers">
              {selectedStickers.map((id) => (
                <span key={id} className="strip__sticker-tag">
                  {AVAILABLE_STICKERS.find((s) => s.id === id)?.label.split(' ')[0]}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className={`strip__frames strip__frames--${layoutMode}`}>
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
          {caption.trim() && (
            <p className="strip__caption">"{caption.trim()}"</p>
          )}
          <div className="strip__meta">
            <span className="strip__date">{today()}</span>
            <span className="strip__mood">
              {photos[0]?.mood ?? ''} mood
            </span>
          </div>
        </div>
      </motion.div>

      <div className="strip-page__actions">
        <button className="action-btn action-btn--ghost" onClick={onReshoot}>
          Reshoot
        </button>
        <button
          className="action-btn action-btn--ghost"
          onClick={handleCopyImage}
          title="Copy strip image to clipboard"
        >
          {copyStatus === 'copied' ? '✓ Copied' : copyStatus === 'unsupported' ? 'Clipboard N/A' : '📋 Copy'}
        </button>
        {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
          <button
            className="action-btn action-btn--ghost"
            onClick={handleShare}
            title="Share strip"
          >
            ↗️ Share
          </button>
        )}
        <motion.button
          className="action-btn action-btn--primary"
          onClick={handleDownload}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
        >
          Download
        </motion.button>
      </div>

      {photos.length > 0 && (
        <div className="single-downloads">
          <span className="single-downloads__label">Save Individual Photos</span>
          <div className="single-downloads__buttons">
            {photos.map((photo, i) => (
              <button
                key={i}
                type="button"
                className="single-download-btn"
                onClick={() => handleDownloadSingle(photo.src, i)}
              >
                Snap #{i + 1}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default Strip
