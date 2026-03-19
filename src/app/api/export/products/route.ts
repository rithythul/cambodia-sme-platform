import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getProducts } from '@/modules/inventory/services/product.service'
import { exportProductsToExcel } from '@/services/export.service'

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

    // Fetch products
    const products = await getProducts(orgId)

    // Map to export format
    const exportData = products.map((p) => ({
      id: p.id,
      name: p.name,
      sku: null, // SKU not in current schema
      unit: p.unit,
      currentStock: p.currentStock,
      reorderLevel: p.reorderLevel,
      unitCostCents: null, // Cost not in current schema
      currency: 'USD' as const, // Default currency
    }))

    // Generate Excel
    const buffer = await exportProductsToExcel(exportData)

    const timestamp = new Date().toISOString().split('T')[0]
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="products-${timestamp}.xlsx"`,
      },
    })
  } catch (error) {
    console.error('Error exporting products:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
