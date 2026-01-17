# 🚀 Quick Start Guide - ReadAI

## Installation & Running

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Open in browser
# Visit: http://localhost:3000
```

## First Steps

1. **Click "Initialize Neural Link"** to upload a PDF
2. **Navigate** using the sidebar or scroll
3. **Try selecting text** - you'll see a menu with options:
   - 🎧 **Listen** - Hear the text read aloud
   - 🔍 **Define** - Get dictionary definition (single words)
   - 🧠 **Ask** - Send to AI chat for explanation

## Features Overview

### 📖 Reading
- **Zoom**: Use +/- buttons in header
- **Navigate**: Click thumbnails or outline items
- **Dark Mode**: Moon/sun icon in header
- **Progress**: Watch the blue bar fill as you read

### 💬 Chat (Dico Mind)
- **Open/Close**: Click the ink drop icon
- **3 Modes**:
  - **Pulse**: Quick responses
  - **Depth**: More thoughtful answers
  - **Global**: Contextual understanding
- **Ask Anything**: Chat understands current page context

### 🎯 Selection Tools
1. Select any text in the PDF
2. Menu appears above selection
3. Choose action:
   - Listen (TTS)
   - Define (Dictionary)
   - Ask (Chat)

### 🗂️ Sidebar
- **Visuals Tab**: Page thumbnails for quick navigation
- **Outline Tab**: Document structure/table of contents

## Keyboard Shortcuts

- **Enter** in chat input → Send message
- **Click page thumbnail** → Jump to page
- **Scroll** → Auto-updates current page

## Tips for Best Experience

1. ✅ Use Chrome/Edge for best text-to-speech voices
2. ✅ Try dark mode for night reading
3. ✅ Adjust zoom to your preference (80-150% recommended)
4. ✅ Use outline navigation for long documents
5. ✅ Select unfamiliar words for instant definitions

## Troubleshooting

**PDF won't load?**
- Make sure file is valid PDF format
- Try smaller file first (< 10MB)

**Text-to-speech not working?**
- Check browser supports Web Speech API
- Allow audio permissions if prompted

**Dictionary not working?**
- Requires internet connection
- Try single words only (not phrases)

**Chat seems basic?**
- It's a mock AI (no API key needed)
- Responses are contextual to page content
- Try different question formats

## What Works Without Internet

- ✅ PDF viewing
- ✅ Navigation
- ✅ Text selection
- ✅ Chat (mock responses)
- ❌ Dictionary lookups (needs API)
- ⚠️ First load (needs CDN)

## Build for Production

```bash
# Build
npm run build

# Preview build
npm run preview

# Deploy 'dist' folder to any static host
```

---

**Enjoy your sentient reading experience! 📚✨**
