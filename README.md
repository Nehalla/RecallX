# RecallX

**Study smarter. Revise faster. Learn in your language.**

RecallX is an AI-powered adaptive examination preparation platform built for **GDG IdeaSprint 2.0 (Track 02 — #Study_Flow)**. It transforms PDFs, handwritten/printed note images, and plain text into structured Smart Notes, intelligent Flashcards, interactive AI Quizzes, real-time Weakness Detection, time-constrained Exam Rescue Plans, and downloadable multilingual Audio Summaries in **English**, **Hindi (हिन्दी)**, and **Odia (ଓଡ଼ିଆ)**.

## Core Features
- **Smart Notes**: Multimodal understanding of PDFs, handwritten note photos, and text with chapter summaries, topic breakdowns, definitions, formulas, source references, and clearly labeled inferred exam recommendations.
- **Intelligent Flashcards**: Interactive flip cards with **Known** / **Needs Revision** tracking, missed-only filtering, and adaptive prioritization of weak topics.
- **Interactive AI Quiz**: 4-option MCQs with immediate feedback, explanations, topic-wise accuracy breakdown, and **Retry Incorrect Questions**.
- **Weakness Detection**: Live mastery analytics derived strictly from actual quiz scores and flashcard interactions (no fabricated statistics).
- **Exam Rescue Mode**: Time-boxed revision schedules (`30m`, `1h`, `2h`, `3h`, or custom duration) that strictly respect your remaining time and prioritize weak topics.
- **Multilingual Audio Tutor**: Gemini narration + Sarvam AI translation (`sarvam-translate:v1`) & Bulbul v3 TTS (`bulbul:v3`) in English, Hindi, and Odia with MP3 playback and offline download.
- **Personal Study Library**: Local browser persistence using `localStorage` and `IndexedDB` (no mandatory login).

## Tech Stack
- **Frontend**: React 19, Vite 6, Tailwind CSS 4, Lucide React
- **Backend**: Node.js Vercel Serverless Functions (`api/*.js`) + local `dev-server.js`
- **APIs**: Google Gemini API (`@google/genai`), Sarvam AI API (Translation + Bulbul v3 TTS)

## Local Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` and add your keys:
   ```env
   GEMINI_API_KEY=your_gemini_api_key
   SARVAM_API_KEY=your_sarvam_api_key
   ```
   - Gemini API Key: https://aistudio.google.com/apikey
   - Sarvam AI API Key: https://dashboard.sarvam.ai/

3. **Start the application (API + Frontend)**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Local API & Health Check: `http://localhost:3001/api/health`

4. **Run unit tests & production build**
   ```bash
   npm test
   npm run build
   ```
