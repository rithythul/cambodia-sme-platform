import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { createTransaction, getTransactions } from '@/modules/bookkeeping/services/transaction.service'
import { TransactionFilterSchema } from '@/modules/bookkeeping/schemas/transaction'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const orgId = (session.user as any).orgId
  const searchParams = Object.fromEntries(req.nextUrl.searchParams)

  try {
    const filters = TransactionFilterSchema.parse({
      ...searchParams,
      limit: searchParams.limit ? Number(searchParams.limit) : undefined,
      offset: searchParams.offset ? Number(searchParams.offset) : undefined,
    })
    const result = await getTransactions(orgId, filters)
    return NextResponse.json(result)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const orgId = (session.user as any).orgId
  const body = await req.json()

  try {
    const transaction = await createTransaction(body, orgId)
    return NextResponse.json(transaction, { status: 201 })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }
}
