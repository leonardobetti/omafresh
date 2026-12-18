# Omafresh

A full-screen 6K wallpaper & theme intro gallery for Omarchy color schemes, inspired by [Pristine](https://github.com/bjarneo/pristine).

## Stack

- **Runtime & Package Manager:** Bun
- **Framework:** Vite + React 19 + TypeScript
- **Routing:** TanStack Router (hash history for static deployment)
- **Styling:** Tailwind CSS v4 + Overused Grotesk Variable
- **Icons:** Tabler Icons
- **Motion:** Motion (`motion/react`) with `prefers-reduced-motion` support

## Features

- **Full-screen 6K viewer** with smooth crossfade transitions, adaptive scrims, and separate 1620×3456 portrait mobile crops
- **Theme Intro Videos** (`I` shortcut or **Intro** button) playing silent 1080p MP4 intros directly over the wallpaper
- **Scheme Picker & Mode Filter** (`All / Light / Dark`) with 5 overlapping color swatches per theme
- **Dynamic Filmstrip** supporting any number of wallpapers per theme
- **Download & Omarchy Install** menu with 6K desktop, mobile portrait, one-click `omarchy theme install ...` copy, and GitHub theme links
- **Grid Modal** (`G` shortcut) with responsive tiles, install command copy, and active-work highlight
- **Clean Preview** (`F` shortcut) and touch swipe left/right navigation

## Development

```bash
bun install
bun run dev
```

## Build & Typecheck

```bash
bun run typecheck
bun run build
```
