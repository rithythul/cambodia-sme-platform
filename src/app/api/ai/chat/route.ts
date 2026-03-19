import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { chat } from '@/modules/ai/services/chat.service'
import { getTransactions } from '@/modules/bookkeeping/services/transaction.service'
import { getProducts } from '@/modules/inventory/services/product.service'
import { getInvoices } from '@/modules/invoicing/services/invoice.service'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 })
    }

    const { messages } = await request.json()
    if (!messages || !Array.isArray(messages)) {
      return new Response(JSON.stringify({ error: 'Messages required' }), { status: 400 })
    }

    const orgId = (session.user as any).orgId

    // Fetch context (last 30 transactions, products, invoices)
    const [transactions, products, invoices] = await Promise.all([
      getTransactions(orgId, { limit: 30 }).then(txs => txs.map(t => ({
        type: t.type,
        amountCents: t.amountCents,
        currency: t.currency,
        description: t.description,
      }))),
      getProducts(orgId).then(prods => prods.map(p => ({
        name: p.name,
        currentStock: p.currentStock,
        unit: p.unit,
      }))),
      getInvoices(orgId).then(invs => invs.map(i => ({
        status: i.status,
        totalCents: i.totalCents,
        currency: i.currency,
      }))),
    ])

    const encoder = new TextEncoder()
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of chat(messages, { transactions, products, invoices })) {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify({ text: chunk })}\n\n`))
          }
          controller.enqueue(encoder.encode('data: [DONE]\n\n'))
          controller.close()
        } catch (error) {
          controller.error(error)
        }
      },
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    })
  } catch (error) {
    console.error('Chat error:', error)
    return new Response(JSON.stringify({ error: 'Internal error' }), { status: 500 })
  }
}
