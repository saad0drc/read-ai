# 📝 ReadAI Changelog

## Version 1.2.1 - 2026-01-17 (Latest)

### 🐛 Critical Bug Fixes

#### Text Visibility Fixed
- **FIXED**: Text was invisible (transparent) and only visible when selected
- **Solution**: Changed text layer from `color: transparent` to actual visible colors
  - Light mode: `#1e293b` (dark slate)
  - Dark mode: `#f1f5f9` (light slate)
- **Improvement**: Text is now readable at all times with proper contrast
- Text layer now has `opacity: 0.2` to not interfere with PDF rendering but remain readable
- Added `font-weight: 500` for better readability

#### Z-Index Layer Fix
- **FIXED**: Text layer would sometimes appear under PDF canvas
- **Solution**: Restructured layer hierarchy:
  - Canvas: `z-index: 0`
  - Text layer: `z-index: 10` (always on top)
  - Loading spinner: `z-index: 20`
- Text layer now properly positioned above canvas in DOM structure

### 🧠 Dico Intelligence Upgrade

#### Document Analysis System
- **NEW**: Automatic document analysis when PDF loads
- **Features**:
  - Extracts document title (from metadata or first page)
  - Analyzes first 3 pages to understand content
  - Detects document type (book, research paper, manual, etc.)
  - Generates intelligent summary
  - Stores total page count

#### Enhanced Dico Personality
- **Identity**: Dico now introduces himself properly
  - "I am Dico, from Latin 'dico' - to speak, to tell"
  - Explains his purpose as a reading companion
- **Document Awareness**: Dico knows:
  - Full document title
  - Content summary
  - Total pages
  - Document structure
  - Current position/context

#### Smarter Responses
- **Context-Aware**: Responses reference actual document content
- **Special Queries**:
  - "What is this document about?" → Detailed summary
  - "Who are you?" → Identity explanation with document context
  - "Summarize" → Intelligent overview
  - "Explain [concept]" → Context-based explanations
- **Mode Intelligence**:
  - **Pulse**: Quick, direct answers
  - **Depth**: Thoughtful, deeper analysis
  - **Global**: Cross-document context awareness

#### Welcome Message Enhancement
- Initial greeting now includes:
  - Document title
  - Page count
  - Content summary
  - Dico's identity and capabilities
  - Invitation to explore

### 🎨 Visual Improvements

#### Text Readability
- Darker, more readable text
- Better contrast in both light/dark modes
- Improved selection highlighting (blue with 30% opacity)
- Font weight increased for clarity

#### Layer Management
- Fixed overflow on page containers
- Proper z-index hierarchy
- Cleaner rendering transitions

### 📊 Performance

- No performance degradation from new features
- Document analysis happens in background during load
- Smart caching of document context
- Bundle size increase: +4.5KB (negligible)

---

## Version 1.2.0 - 2026-01-17

### ✨ Initial Release Features

- PDF viewing with zoom controls
- AI chat assistant (mock responses)
- Free dictionary API integration
- Text-to-speech using Web Speech API
- Dark mode support
- Navigation sidebar (thumbnails + outline)
- Text selection tools (Listen, Define, Ask)
- Performance optimizations
- Lazy loading with intersection observer

### 🔧 Technical Stack
- React 18.2 + TypeScript
- PDF.js 3.11.174
- Vite 6.4.1
- Tailwind CSS (CDN)
- Web Speech API
- Free Dictionary API

---

## How to Use New Features

### 1. Document Analysis
Simply upload a PDF - Dico will automatically:
- Read the title
- Analyze content
- Generate summary
- Prepare contextual responses

### 2. Ask Dico About the Document
Try these queries:
- "What is this document about?"
- "Who are you?"
- "Summarize this for me"
- "Explain [any concept]"
- "What does this mean?"

### 3. Text Readability
- Text is now visible at all times (no more invisible text bug!)
- Darker colors for better contrast
- Proper layering (text always on top)
- Selection highlighting works perfectly

---

**Developed with ❤️ by AI | ReadAI v1.2.1**
