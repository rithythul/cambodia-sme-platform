# Plan 4: AI Layer

> **Goal:** Integrate Google Gemini for AI-powered features: NLP transaction entry, voice input, photo receipt OCR, and streaming chat assistant.

**Tech Stack:** Google Gemini API, Google Speech-to-Text, @google/generative-ai

**Depends on:** Plan 3 (Commerce) — complete

---

## Task 1: AI Service Foundation

**Files:**
- `src/modules/ai/services/gemini.service.ts`
- `src/modules/ai/schemas/prompt.ts`
- `src/lib/ai-config.ts`

Create Gemini client wrapper with:
- API key from env (`GEMINI_API_KEY`)
- Usage tracking per org (store in DB)
- Rate limiting (50 free / 500 premium per month)
- Multi-model router (flash for fast, pro for complex)

---

## Task 2: NLP Transaction Entry

**Files:**
- `src/modules/ai/services/nlp-transaction.service.ts`
- `src/app/api/ai/parse-transaction/route.ts`
- `src/modules/ai/components/nlp-input.tsx`

Parse natural language into transaction:
- "bought 500kg rice for $200" → { type: 'expense', amount: 20000, currency: 'USD', description: '500kg rice' }
- "sold 10 bags cashew ៛150,000" → { type: 'income', amount: 15000000, currency: 'KHR', description: '10 bags cashew' }

Support Khmer, English, and mixed input.

---

## Task 3: Voice Input (Khmer)

**Files:**
- `src/modules/ai/services/speech-to-text.service.ts`
- `src/app/api/ai/transcribe/route.ts`
- `src/modules/ai/components/voice-button.tsx`

Use Google Speech-to-Text API:
- Support Khmer (km-KH) and English (en-US)
- Return transcript for confirmation before parsing
- Integrate with NLP transaction entry

---

## Task 4: Photo Receipt OCR

**Files:**
- `src/modules/ai/services/vision.service.ts`
- `src/app/api/ai/ocr-receipt/route.ts`
- `src/modules/ai/components/receipt-scanner.tsx`

Use Gemini Vision to:
- Extract text from receipt photos
- Parse merchant, date, line items, total
- Pre-fill transaction form for confirmation

---

## Task 5: Streaming Chat Assistant

**Files:**
- `src/modules/ai/services/chat.service.ts`
- `src/app/api/ai/chat/route.ts`
- `src/modules/ai/components/chat-panel.tsx`

Features:
- Streaming responses (SSE)
- Context from user's transactions, inventory, orders
- Ask questions: "How much did I spend this month?" "What's my profit margin on rice?"
- Proactive suggestions based on data patterns

---

## Task 6: Chat History & Context

**Files:**
- `src/modules/ai/services/chat-history.service.ts`
- `src/app/api/ai/chat-history/route.ts`

Store chat history per user for context continuity.

---

## Task 7: AI Usage Tracking

**Files:**
- `src/modules/ai/services/usage.service.ts`
- Update: `prisma/schema.prisma` (add AiUsage model)

Track:
- Requests per org
- Tokens used
- Model used
- Block when quota exceeded

---

## Task 8: Final Verification

Run tests, verify build, count routes.
