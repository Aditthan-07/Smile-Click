# SmileClick 📸

A modern, smile-focused digital photo booth — built with React, Vite, and a curated set of CSS mood filters.

## What it does

SmileClick turns your browser into a personal photo booth. Users land on a branded welcome screen, enter the studio, pick a **mood filter**, and hit *Take 3 Shots* — the app automatically runs a 3–2–1 countdown for each photo. After all three snaps, a downloadable **film-strip keepsake** is generated, branded with the date and selected mood.

## Mood filters

| Filter | Effect |
|--------|--------|
| Golden | Warm sepia-tinted contrast |
| Dreamy | Soft, desaturated glow |
| Vivid  | Punchy high-saturation |
| Noir   | Classic black & white |
| Arctic | Cool blue-shifted tones |
| Lush   | Green hue shift |
| Dusk   | Purple-rose warmth |

## Tech stack

- **React 19** + **Vite 7**
- **react-webcam** — live camera feed
- **framer-motion** — page and element animations
- **html2canvas** — strip export to JPEG

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Build for production

```bash
npm run build
npm run preview
```

## Project structure

```
smileclick/
├── index.html
├── vite.config.js
├── package.json
└── src/
    ├── index.css          # global tokens & reset
    ├── App.jsx
    ├── hooks/
    │   └── usePhotoSequence.js   # countdown + capture logic
    └── components/
        ├── LandingPage.jsx/.css  # welcome screen
        ├── Studio.jsx/.css       # webcam + mood selector
        └── Strip.jsx/.css        # photo strip result + download
```

## Camera permissions

SmileClick requires webcam access. When prompted by your browser, allow camera access to use the booth.

---

Made with React · Vite · framer-motion
