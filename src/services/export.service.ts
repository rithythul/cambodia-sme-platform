import ExcelJS from 'exceljs'

type Currency = 'USD' | 'KHR'

interface TransactionExport {
  id: string
  type: string
  amountCents: number
  currency: Currency
  category: string
  description: string | null
  date: Date
}

interface ProductExport {
  id: string
  name: string
  sku: string | null
  unit: string
  currentStock: number
  reorderLevel: number | null
  unitCostCents: number | null
  currency: Currency
}

function formatMoneyCents(cents: number, currency: Currency): string {
  if (currency === 'KHR') {
    return `៛${(cents / 100).toLocaleString('km-KH')}`
  }
  return `$${(cents / 100).toFixed(2)}`
}

/**
 * Exports transactions to an Excel workbook.
 * Uses exceljs for proper Khmer UTF-8 support.
 */
export async function exportTransactionsToExcel(
  transactions: TransactionExport[],
  currency: Currency = 'USD',
): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook()
  workbook.creator = 'Cambodia SME Platform'
  workbook.created = new Date()

  const sheet = workbook.addWorksheet('Transactions', {
    views: [{ state: 'frozen', ySplit: 1 }],
  })

  // Define columns
  sheet.columns = [
    { header: 'Date', key: 'date', width: 15 },
    { header: 'Type', key: 'type', width: 10 },
    { header: 'Category', key: 'category', width: 20 },
    { header: 'Description', key: 'description', width: 40 },
    { header: 'Amount', key: 'amount', width: 15 },
    { header: 'Currency', key: 'currency', width: 10 },
  ]

  // Style header row
  sheet.getRow(1).font = { bold: true }
  sheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFE0E0E0' },
  }

  // Add data rows
  for (const tx of transactions) {
    sheet.addRow({
      date: tx.date.toLocaleDateString('en-US'),
      type: tx.type.charAt(0).toUpperCase() + tx.type.slice(1),
      category: tx.category,
      description: tx.description || '',
      amount: formatMoneyCents(tx.amountCents, tx.currency),
      currency: tx.currency,
    })
  }

  // Generate buffer
  const buffer = await workbook.xlsx.writeBuffer()
  return Buffer.from(buffer as ArrayBuffer)
}

/**
 * Exports products/inventory to an Excel workbook.
 */
export async function exportProductsToExcel(
  products: ProductExport[],
  currency: Currency = 'USD',
): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook()
  workbook.creator = 'Cambodia SME Platform'
  workbook.created = new Date()

  const sheet = workbook.addWorksheet('Products', {
    views: [{ state: 'frozen', ySplit: 1 }],
  })

  // Define columns
  sheet.columns = [
    { header: 'Name', key: 'name', width: 25 },
    { header: 'SKU', key: 'sku', width: 15 },
    { header: 'Unit', key: 'unit', width: 10 },
    { header: 'Current Stock', key: 'stock', width: 15 },
    { header: 'Reorder Level', key: 'reorder', width: 15 },
    { header: 'Unit Cost', key: 'cost', width: 15 },
    { header: 'Currency', key: 'currency', width: 10 },
    { header: 'Status', key: 'status', width: 12 },
  ]

  // Style header row
  sheet.getRow(1).font = { bold: true }
  sheet.getRow(1).fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFE0E0E0' },
  }

  // Add data rows
  for (const product of products) {
    const isLowStock = product.reorderLevel !== null && product.currentStock <= product.reorderLevel
    sheet.addRow({
      name: product.name,
      sku: product.sku || '',
      unit: product.unit,
      stock: product.currentStock,
      reorder: product.reorderLevel ?? '',
      cost: product.unitCostCents ? formatMoneyCents(product.unitCostCents, product.currency) : '',
      currency: product.currency,
      status: isLowStock ? 'Low Stock' : 'OK',
    })
  }

  // Generate buffer
  const buffer = await workbook.xlsx.writeBuffer()
  return Buffer.from(buffer as ArrayBuffer)
}
