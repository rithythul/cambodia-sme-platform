import { generateText } from './gemini.service'

interface ReceiptItem {
  description: string
  quantity?: number
  unitPrice?: number
  total?: number
}

interface ParsedReceipt {
  merchant?: string
  date?: string
  items: ReceiptItem[]
  total?: number
  currency: string
}

export async function parseReceipt(imageBase64: string): Promise<ParsedReceipt> {
  const prompt = `Analyze this receipt image and extract information. Return JSON only:
{
  "merchant": "store name if visible",
  "date": "YYYY-MM-DD if visible",
  "items": [{"description": "item name", "quantity": number, "unitPrice": number, "total": number}],
  "total": total amount as number,
  "currency": "USD" or "KHR"
}

If something is not visible, omit it. Be accurate with numbers.`

  try {
    const { getGeminiClient } = await import('./gemini.service.js')
    const client = getGeminiClient()
    const model = client.getGenerativeModel({ model: 'gemini-2.0-flash' })
    
    const result = await model.generateContent([
      { text: prompt },
      {
        inlineData: {
          mimeType: 'image/jpeg',
          data: imageBase64,
        },
      },
    ])
    
    const text = result.response.text()
    const jsonMatch = text.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      return { items: [], currency: 'USD' }
    }
    
    return JSON.parse(jsonMatch[0])
  } catch (error) {
    console.error('Failed to parse receipt:', error)
    return { items: [], currency: 'USD' }
  }
}
