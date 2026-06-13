import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Studio from './Studio'
import './LandingPage.css'

const LandingPage = () => {
  const [launched, setLaunched] = useState(false)

  return (
    <AnimatePresence mode="wait">
      {!launched ? (
        <motion.main
          key="landing"
          className="landing"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.5 }}
        >
          <div className="landing__bg-circles" aria-hidden="true">
            <span className="circle circle--1" />
            <span className="circle circle--2" />
            <span className="circle circle--3" />
          </div>

          <header className="landing__header">
            <div className="wordmark">
              <span className="wordmark__smile">Smile</span>
              <span className="wordmark__click">Click</span>
            </div>
          </header>

          <section className="landing__hero">
            <p className="landing__eyebrow">Your digital photo booth</p>
            <h1 className="landing__headline">
              Every smile<br />
              <em>tells a story.</em>
            </h1>
            <p className="landing__body">
              Pick a mood, strike a pose, and walk away with a film-strip
              keepsake — no coins required.
            </p>

            <motion.button
              className="landing__cta"
              onClick={() => setLaunched(true)}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 400, damping: 20 }}
            >
              Open the Booth
              <span className="cta__arrow">→</span>
            </motion.button>
          </section>

          <footer className="landing__footer">
            <span>SmileClick</span>
            <span className="dot" aria-hidden="true">·</span>
            <span>{new Date().getFullYear()}</span>
          </footer>
        </motion.main>
      ) : (
        <motion.div
          key="studio"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
        >
          <Studio onExit={() => setLaunched(false)} />
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default LandingPage
