import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getTransactions } from '@/modules/bookkeeping/services/transaction.service'
import { exportTransactionsToExcel } from '@/services/export.service'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const orgId = (session.user as any).orgId
    const { searchParams } = new URL(request.url)
    const format = searchParams.get('format') || 'xlsx'

    if (format !== 'xlsx') {
      return NextResponse.json({ error: 'Only xlsx format supported' }, { status: 400 })
    }

    // Fetch transactions
    const transactions = await getTransactions(orgId, {})

    // Map to export format
    const exportData = transactions.map((tx) => ({
      id: tx.id,
      type: tx.type,
      amountCents: tx.amountCents,
      currency: tx.currency,
      category: tx.category?.name || 'Uncategorized',
      description: tx.description,
      date: tx.date,
    }))

    // Generate Excel
    const buffer = await exportTransactionsToExcel(exportData)

    const timestamp = new Date().toISOString().split('T')[0]
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="transactions-${timestamp}.xlsx"`,
      },
    })
  } catch (error) {
    console.error('Error exporting transactions:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
