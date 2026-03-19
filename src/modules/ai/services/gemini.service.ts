import { GoogleGenerativeAI } from '@google/generative-ai'

let genAI: GoogleGenerativeAI | null = null

export function getGeminiClient(apiKey?: string): GoogleGenerativeAI {
  const key = apiKey || process.env.GEMINI_API_KEY
  if (!key) {
    throw new Error('GEMINI_API_KEY not configured')
  }
  if (!genAI) {
    genAI = new GoogleGenerativeAI(key)
  }
  return genAI
}

export type GeminiModel = 'flash' | 'pro'

export function getModel(type: GeminiModel = 'flash') {
  const client = getGeminiClient()
  return client.getGenerativeModel({
    model: type === 'pro' ? 'gemini-1.5-pro' : 'gemini-2.0-flash',
  })
}

export async function generateText(prompt: string, model: GeminiModel = 'flash'): Promise<string> {
  const genModel = getModel(model)
  const result = await genModel.generateContent(prompt)
  return result.response.text()
}

export async function* streamText(prompt: string, model: GeminiModel = 'flash'): AsyncGenerator<string> {
  const genModel = getModel(model)
  const result = await genModel.generateContentStream(prompt)
  for await (const chunk of result.stream) {
    const text = chunk.text()
    if (text) yield text
  }
}
