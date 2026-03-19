import { streamText } from './gemini.service'
import type { ChatMessage } from '../schemas/prompt'

const SYSTEM_PROMPT = `You are a helpful business assistant for Cambodian SME owners. You help with:
- Bookkeeping questions (income, expenses, profit)
- Inventory management
- Invoice and order tracking
- Business insights and advice

Always respond in the same language the user uses (Khmer, English, or Chinese).
Be concise and practical. Use specific numbers from the context when available.

Current date: ${new Date().toISOString().split('T')[0]}
Currency context: User may use USD ($) or Khmer Riel (៛). ៛4000 ≈ $1.`

export async function* chat(
  messages: ChatMessage[],
  context?: {
    transactions?: Array<{ type: string; amountCents: number; currency: string; description: string | null }>
    products?: Array<{ name: string; currentStock: number; unit: string }>
    invoices?: Array<{ status: string; totalCents: number; currency: string }>
  }
): AsyncGenerator<string> {
  // Build context string
  let contextStr = ''
  if (context) {
    if (context.transactions && context.transactions.length > 0) {
      const totalIncome = context.transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amountCents, 0)
      const totalExpense = context.transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amountCents, 0)
      contextStr += `\n\nUser's transaction summary:\n- Total transactions: ${context.transactions.length}\n- Total income: ${totalIncome} cents\n- Total expenses: ${totalExpense} cents\n- Net profit: ${totalIncome - totalExpense} cents`
    }
    if (context.products && context.products.length > 0) {
      contextStr += `\n\nUser's inventory:\n${context.products.map(p => `- ${p.name}: ${p.currentStock} ${p.unit}`).join('\n')}`
    }
    if (context.invoices && context.invoices.length > 0) {
      const unpaid = context.invoices.filter(i => i.status !== 'paid')
      contextStr += `\n\nInvoices:\n- Total: ${context.invoices.length}\n- Unpaid: ${unpaid.length}`
    }
  }

  const formattedMessages = messages.map(m => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`).join('\n')
  const prompt = `${SYSTEM_PROMPT}${contextStr}\n\nConversation:\n${formattedMessages}\n\nAssistant:`

  yield* streamText(prompt)
}
