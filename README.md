# RecallX — AI-Powered Adaptive Exam Preparation Platform

**Study smarter. Revise faster. Learn in your language.**

> **Competition:** GDG IdeaSprint 2.0  
> **Track:** Track 02 — `#Study_Flow`  
> **Problem Statement:** Quick lecture note summarizer plus AI flashcard quiz maker.  
> **Target Users:** School and college students preparing for examinations under strict time constraints, students overwhelmed by dense study materials, and students who learn best in their native regional language.

---

## Proposed Solution

**RecallX** bridges the gap between passive summarization and active retention. Unlike generic document tools, RecallX establishes a closed-loop adaptive revision flow: it transforms raw study inputs (PDFs, handwritten note images, and plain text) into structured revision materials, tests student comprehension via interactive quizzes and flashcards, computes real-time weakness telemetry, generates time-boxed revision schedules, and outputs synchronized educational audio summaries in **English**, **Hindi (हिन्दी)**, and **Odia (ଓଡ଼ିଆ)**.

---

## Core Features

- **Smart Notes (Multimodal Document Understanding):**
  - Accepts PDF documents, handwritten notes, printed note images, and raw lecture text.
  - Generates chapter summaries, high-yield concept cards, topic breakdowns, definitions, and equations.
  - Preserves source section/page references (`sourceRef`) and distinguishes inferred exam recommendations from factual material.
  - One-click copy and Markdown (`.md`) download.

- **Intelligent Active Recall Flashcards:**
  - 3D interactive flip cards with difficulty tags and topic metadata.
  - Student interaction tracking: **Known** vs. **Needs Revision**.
  - Adaptive prioritization: Automatically brings repeatedly missed concepts and identified weak topics to the front of the deck.
  - Filter view for reviewing targeted weak cards separately.

- **Interactive AI Exam Simulator (Quiz):**
  - Source-grounded 4-option multiple-choice questions with balanced, shuffled options.
  - Immediate tactile feedback with detailed conceptual explanations for correct and incorrect options.
  - Exact score calculations and topic-wise accuracy breakdowns.
  - One-click **Retry Incorrect Questions** without re-generating or losing context.

- **Weakness Detection Telemetry:**
  - Aggregates actual quiz attempts and flashcard interactions.
  - Calculates genuine topic accuracy percentages without fabricating student progress.
  - Highlights weak topics (<65% accuracy or repeated misses) to guide focused revision.

- **Exam Rescue Mode (Primary Competition Innovation):**
  - Addresses last-minute exam pressure with preset time intervals (**30 min**, **1 hour**, **2 hours**, **3 hours**, or custom duration).
  - Dynamically computes a prioritized revision schedule balancing concept reading, formula review, flashcard drills, practice quizzes, and final wraps.
  - Strictly respects the invariant `totalAllocatedMinutes <= totalAvailableMinutes`.
  - Interactive task checklist tracking real completion percentages.

- **Multilingual Audio Tutor (Major Differentiator):**
  - Tri-lingual audio revision in **English**, **Hindi (हिन्दी)**, and **Odia (ଓଡ଼ିଆ)**.
  - Generates conversational narration via Google Gemini, translates using Sarvam AI (`sarvam-translate:v1`), and synthesizes high-fidelity speech using Sarvam Bulbul v3 (`bulbul:v3`).
  - Target duration options: 1-minute quick recap, 3-minute standard revision, or 5-minute deep dive.
  - Built-in audio player with play, pause, seek, replay controls, synchronized transcript, and downloadable **MP3**.

- **Personal Study Library:**
  - Zero-login, client-side persistence using `IndexedDB` for study materials and audio blobs, plus `localStorage` for preferences.
  - Study sessions and practice telemetry survive page refreshes and browser restarts.

---

## Unique Selling Proposition (USP)

1. **Closed-Loop Adaptive Telemetry:** Quiz misses and flashcard struggles feed directly into weakness detection and reorder future study sessions.
2. **Strictly Time-Constrained Exam Rescue:** Students can specify their exact time until an exam to generate an actionable, minute-by-minute survival schedule.
3. **True Regional Language Accessibility:** High-quality Odia (`od-IN`) and Hindi (`hi-IN`) speech synthesis with natural technical terminology preservation via Sarvam Bulbul v3.

---

## Architecture & Workflow

```
[Student Upload]
  PDF / Image / Notes
         │
         ▼
[Frontend UI (React 19 + Vite 6 + Tailwind CSS 4)]
         │
         ▼
[Vercel Serverless Functions (`/api/*`)]
         │
    ┌────┴─────────────────────────────┐
    ▼                                  ▼
[Google Gemini API]              [Sarvam AI API]
- Multimodal extraction           - Translation (`sarvam-translate:v1`)
- Smart Notes & Questions         - Bulbul v3 TTS (`bulbul:v3`)
- Rescue Schedule Planning        - MP3 Audio Generation (EN/HI/OR)
    │                                  │
    └────┬─────────────────────────────┘
         ▼
[Client-Side Persistence (IndexedDB + localStorage)]
- Adaptive Flashcards & Weakness Telemetry
- Offline Playable MP3 Audio Cache
```

---

## External API Integrations

Strictly limited to two external providers:

1. **Google Gemini API (`@google/genai`)**
   - **Primary Model:** `gemini-3.5-flash` (with automated fallback to `gemini-3.8-flash` / `gemini-3.7-flash`).
   - Multimodal document analysis, structured JSON notes, flashcards, MCQs, and conversational narration scripts.
   - Environment Variable: `GEMINI_API_KEY`

2. **Sarvam AI API**
   - **Translation Endpoint:** `/translate` with `sarvam-translate:v1` for English to Hindi (`hi-IN`) and English to Odia (`od-IN`).
   - **Text-to-Speech Endpoint:** `/text-to-speech` with `bulbul:v3` (`shubh` voice, 22,050 Hz MP3) across all three languages.
   - Environment Variable: `SARVAM_API_KEY`

---

## Local Setup & Development

### Prerequisites
- Node.js >= 20.x
- npm >= 10.x

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/Nehalla/RecallX.git
cd RecallX
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and provide your API keys:
```env
GEMINI_API_KEY=your_gemini_api_key_here
SARVAM_API_KEY=your_sarvam_api_key_here
```

### 3. Start Development Server
Starts both the local API proxy (`dev-server.js` on port 3001) and Vite frontend (port 5173):
```bash
npm run dev
```
Open **http://localhost:5173/** in your browser.

### 4. Run Automated Tests & Production Build
```bash
npm test
npm run build
```

---

## Known Limitations

- **Upload Limits:** In serverless environments, file uploads are capped at ~3 MB binary (~4.2 MB base64) to conform to payload constraints.
- **Client Storage:** Study decks and audio blobs are stored in browser `IndexedDB`. Clearing browser site data will reset locally saved sessions.
- **Live Internet Requirement:** Live generation of new notes, quizzes, translations, and audio requires active internet connectivity. Downloaded MP3s can be reviewed entirely offline.
