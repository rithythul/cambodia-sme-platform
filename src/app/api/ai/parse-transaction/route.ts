import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { parseTransaction, quickParse } from '@/modules/ai/services/nlp-transaction.service'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { input } = await request.json()
    if (!input || typeof input !== 'string') {
      return NextResponse.json({ error: 'Input required' }, { status: 400 })
    }

    // Try AI parsing first, fallback to quick parse
    let result = await parseTransaction(input)
    if (!result) {
      result = quickParse(input)
    }

    if (!result) {
      return NextResponse.json({ error: 'Could not parse transaction' }, { status: 400 })
    }

    return NextResponse.json({ success: true, transaction: result })
  } catch (error) {
    console.error('Parse transaction error:', error)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
