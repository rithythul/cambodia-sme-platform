import { generateText } from './gemini.service'
import type { ParsedTransaction } from '../schemas/prompt'

const PARSE_PROMPT = `You are a transaction parser for a Cambodian SME business app. Parse the user's input into a transaction.

Rules:
- Amounts in dollars should be converted to cents (multiply by 100)
- Amounts in riels (៛) should be converted to cents (multiply by 100, since 1 riel = 100 sen in our system, use ៛4000 = $1 for conversion)
- "bought", "paid", "spent" = expense
- "sold", "received", "earned" = income
- Extract the description from the items/purpose
- Default currency is USD unless ៛ is mentioned

Return JSON only, no explanation:
{ "type": "income" | "expense", "amountCents": number, "currency": "USD" | "KHR", "description": "string", "categoryHint": "string (optional)" }

User input: `

export async function parseTransaction(input: string): Promise<ParsedTransaction | null> {
  try {
    const response = await generateText(PARSE_PROMPT + input)
    // Extract JSON from response
    const jsonMatch = response.match(/\{[\s\S]*\}/)
    if (!jsonMatch) return null
    
    const parsed = JSON.parse(jsonMatch[0])
    return {
      type: parsed.type,
      amountCents: parsed.amountCents,
      currency: parsed.currency,
      description: parsed.description,
      categoryHint: parsed.categoryHint,
    }
  } catch (error) {
    console.error('Failed to parse transaction:', error)
    return null
  }
}

// Common patterns for quick parsing (fallback if AI fails)
export function quickParse(input: string): ParsedTransaction | null {
  const lower = input.toLowerCase()
  
  // Detect type
  const isExpense = /bought|paid|spent|purchase|bought|cost/.test(lower)
  const isIncome = /sold|received|earned|sale|income/.test(lower)
  if (!isExpense && !isIncome) return null
  
  // Extract amount
  const usdMatch = input.match(/\$?(\d+(?:\.\d+)?)/)
  const khrMatch = input.match(/៛\s*(\d+(?:,\d+)*)/)
  
  let amountCents = 0
  let currency: 'USD' | 'KHR' = 'USD'
  
  if (khrMatch) {
    currency = 'KHR'
    amountCents = parseInt(khrMatch[1].replace(/,/g, ''), 10) * 100
  } else if (usdMatch) {
    currency = 'USD'
    amountCents = Math.round(parseFloat(usdMatch[1]) * 100)
  } else {
    return null
  }
  
  return {
    type: isIncome ? 'income' : 'expense',
    amountCents,
    currency,
    description: input.replace(/\$?\d+(?:\.\d+)?/g, '').replace(/៛\s*\d+/g, '').trim(),
  }
}
