# SmileClick 📸

[![CI](https://github.com/Aditthan-07/Smile-Click/actions/workflows/ci.yml/badge.svg)](https://github.com/Aditthan-07/Smile-Click/actions)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Vitest](https://img.shields.io/badge/Vitest-5-FCC72B?logo=vitest&logoColor=black)](https://vitest.dev/)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-12-0055FF?logo=framer&logoColor=white)](https://www.framer.com/motion/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A modern, smile-focused digital photo booth web application built with **React 19**, **Vite 7**, and **Framer Motion**. Capture authentic moments, personalize retro keepsake film strips or 2x2 collages, stamp decorative stickers, and download or share instantly.

---

## ✨ Features

- 📸 **Smart Photo Booth Sequence**: Automatic countdown timer (`3`, `2`, `1`, `😄`) for each photo snap.
- 🔊 **Web Audio Synthesizer**: Realistic mechanical camera shutter sound effects and countdown beeps synthesized directly in-browser (zero external audio files needed).
- ⚡ **Camera Flash Effect**: Realistic visual flash pulse across the viewfinder on photo capture.
- 🎨 **12 Curated Mood Filters**: Includes Golden, Dreamy, Vivid, Noir, Arctic, Lush, Dusk, Vintage, Cyberpunk, Sunset, Monochrome, and Pastel with live color swatch indicators.
- 🔄 **Front / Rear Camera Switching**: Easily flip between front selfie and rear camera modes on mobile and supported devices.
- 🔢 **Customizable Shot Counts**: Choose between 1 Snap (polaroid style), 3 Snaps (classic strip), or 4 Snaps (extended booth).
- 🎭 **5 Photobooth Themes**: Switch between *Plum Classic*, *Vintage Cream*, *Midnight Noir*, *Blush Rose*, and *Sage Modern*.
- ✍️ **Custom Keepsake Captions**: Add personalized commemorative notes (e.g., "Aditthan's Birthday 2026", "Best Friends Forever") printed on the footer.
- 💖 **Decorative Sticker Stamps**: Toggle fun sticker badges (`✨ Sparkles`, `💖 Love`, `✌️ Chill`, `🌸 Bloom`, `⭐ Star`, `📸 Snap`) directly onto your keepsake.
- 🔲 **Dual Layout Styles**: Switch between classic 1-column Vertical Photobooth Strip and 2x2 Grid Collage format.
- 📋 **1-Click Copy & Social Share**: Copy strip directly to your clipboard or share using the native Web Share API.
- 💾 **High-Res Export & Single Photo Downloads**: Download the full styled strip as a crisp JPEG or save individual photo snaps.
- ⌨️ **Keyboard Shortcuts**: Control the booth hands-free (`Space` to shoot, `M` to cycle mood, `Esc` to exit).
- 🧪 **Automated Testing Suite**: Full unit and component test coverage powered by **Vitest** and **React Testing Library** (`npm test -- --run`).
- 🚀 **Automated CI/CD**: Continuous integration workflow with GitHub Actions validating linting, testing, and production builds.

---

## 🎨 Mood Filters

| Filter | Effect | Tone |
|--------|--------|------|
| **Golden** | Warm sepia-tinted contrast | Sun-drenched warmth |
| **Dreamy** | Soft, desaturated glow | Nostalgic aura |
| **Vivid** | Punchy high-saturation | Bold & vibrant |
| **Noir** | Classic black & white | Timeless cinema |
| **Arctic** | Cool blue-shifted tones | Clean & icy |
| **Lush** | Fresh green hue shift | Earthy natural |
| **Dusk** | Purple-rose warmth | Twilight glow |
| **Vintage** | 70s faded film look | Retro sepia grain |
| **Cyberpunk** | High-contrast neon pop | Electric magenta/cyan |
| **Sunset** | Deep golden hour amber | Radiant evening |
| **Monochrome** | High-drama contrast B&W | Striking monochrome |
| **Pastel** | Washed soft dreamy tint | Modern aesthetic |

---

## ⌨️ Studio Keyboard Shortcuts

| Key | Action |
|-----|--------|
| <kbd>Space</kbd> | Take photos / Start countdown sequence |
| <kbd>M</kbd> | Cycle to next mood filter |
| <kbd>Esc</kbd> | Return to welcome screen |

---

## 🛠️ Tech Stack

- **Framework**: React 19 + Vite 7
- **Animations**: Framer Motion 12
- **Camera Feed**: react-webcam
- **Image Export**: html2canvas
- **Audio Synthesis**: Web Audio API
- **Testing**: Vitest + React Testing Library + jsdom
- **Linting & Formatting**: ESLint 9 + Prettier
- **CI/CD**: GitHub Actions

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ (Node 22 recommended)
- npm 9+

### Installation

```bash
# Clone the repository
git clone https://github.com/Aditthan-07/Smile-Click.git

# Navigate to project folder
cd Smile-Click

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 🧪 Testing & Quality Assurance

```bash
# Run unit and component test suite
npm test

# Run ESLint validation
npm run lint

# Build production bundle
npm run build

# Preview production build locally
npm run preview
```

---

## 📁 Project Structure

```
Smile-Click/
├── .github/
│   └── workflows/
│       └── ci.yml                 # Automated CI build & test pipeline
├── src/
│   ├── components/
│   │   ├── LandingPage.jsx/.css   # Welcome screen + animations
│   │   ├── LandingPage.test.jsx   # Landing page component tests
│   │   ├── Studio.jsx/.css        # Live booth, camera controls, flash & shortcuts
│   │   ├── Strip.jsx/.css         # Customizable strip, themes, stickers & export
│   │   └── Strip.test.jsx         # Strip rendering tests
│   ├── hooks/
│   │   ├── usePhotoSequence.js    # Sequence state, countdown & mood filters
│   │   └── usePhotoSequence.test.js # Hook unit tests
│   ├── utils/
│   │   └── audio.js               # Web Audio API shutter & beep synthesizer
│   ├── test/
│   │   └── setup.js               # Testing Library setup
│   ├── App.jsx
│   ├── index.css                  # Global design tokens & styling
│   └── main.jsx
├── index.html
├── vite.config.js
├── eslint.config.js
├── .prettierrc
└── package.json
```

---

## 📷 Camera Permissions

SmileClick requires webcam access to display the viewfinder and capture photos. When prompted by your browser, click **Allow**. Camera streams are processed 100% locally in your browser and never leave your device.

---

## 📄 License

Distributed under the MIT License. See [LICENSE](LICENSE) for details.
