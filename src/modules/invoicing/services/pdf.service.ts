import React from 'react'
import { renderToBuffer, Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'
import { formatMoney } from '@/lib/money'

// Note: @react-pdf/renderer uses its own React renderer; it works in Next.js API routes
// but must NOT be used in components with React Server Components directly.

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 11,
    fontFamily: 'Helvetica',
    color: '#1a1a1a',
  },
  header: {
    marginBottom: 24,
  },
  orgName: {
    fontSize: 20,
    fontFamily: 'Helvetica-Bold',
    marginBottom: 4,
  },
  invoiceTitle: {
    fontSize: 14,
    color: '#555',
    marginBottom: 2,
  },
  invoiceNumber: {
    fontSize: 12,
    color: '#333',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  section: {
    marginBottom: 8,
  },
  label: {
    fontSize: 9,
    color: '#888',
    marginBottom: 2,
    textTransform: 'uppercase',
  },
  value: {
    fontSize: 11,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    marginVertical: 12,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f5f5f5',
    padding: 6,
    fontFamily: 'Helvetica-Bold',
    fontSize: 10,
  },
  tableRow: {
    flexDirection: 'row',
    padding: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  colDescription: { flex: 3 },
  colQty: { flex: 1, textAlign: 'right' },
  colUnitPrice: { flex: 1.5, textAlign: 'right' },
  colTotal: { flex: 1.5, textAlign: 'right' },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  totalLabel: {
    fontSize: 12,
    fontFamily: 'Helvetica-Bold',
    marginRight: 16,
  },
  totalAmount: {
    fontSize: 12,
    fontFamily: 'Helvetica-Bold',
  },
  footer: {
    marginTop: 40,
    fontSize: 9,
    color: '#999',
    textAlign: 'center',
  },
})

type Currency = 'USD' | 'KHR'

interface OrderItem {
  id: string
  description: string
  quantity: number
  unitPriceCents: number
}

interface InvoiceForPdf {
  id: string
  status: string
  totalCents: number
  currency: string
  dueDate: Date | null
  createdAt: Date
  contact: { name: string } | null
  order: { items: OrderItem[] } | null
}

interface OrgForPdf {
  name: string
}

/**
 * Generates a PDF buffer for the given invoice.
 * Uses @react-pdf/renderer which works in Next.js API routes.
 */
export async function generateInvoicePdf(invoice: InvoiceForPdf, org: OrgForPdf): Promise<Buffer> {
  const currency = invoice.currency as Currency
  const invoiceNumber = invoice.id.slice(-8).toUpperCase()
  const createdDate = invoice.createdAt.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
  const dueDate = invoice.dueDate
    ? invoice.dueDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'N/A'

  const items: OrderItem[] = invoice.order?.items ?? []

  const doc = React.createElement(
    Document,
    null,
    React.createElement(
      Page,
      { size: 'A4', style: styles.page },
      // Header
      React.createElement(
        View,
        { style: styles.header },
        React.createElement(Text, { style: styles.orgName }, org.name),
        React.createElement(Text, { style: styles.invoiceTitle }, 'INVOICE'),
        React.createElement(Text, { style: styles.invoiceNumber }, `#${invoiceNumber}`),
      ),
      // Meta row: bill-to + dates
      React.createElement(
        View,
        { style: styles.row },
        React.createElement(
          View,
          { style: styles.section },
          React.createElement(Text, { style: styles.label }, 'Bill To'),
          React.createElement(Text, { style: styles.value }, invoice.contact?.name ?? 'N/A'),
        ),
        React.createElement(
          View,
          { style: { ...styles.section, alignItems: 'flex-end' } as any },
          React.createElement(Text, { style: styles.label }, 'Date'),
          React.createElement(Text, { style: styles.value }, createdDate),
          React.createElement(Text, { style: { ...styles.label, marginTop: 6 } }, 'Due Date'),
          React.createElement(Text, { style: styles.value }, dueDate),
          React.createElement(Text, { style: { ...styles.label, marginTop: 6 } }, 'Status'),
          React.createElement(Text, { style: styles.value }, invoice.status.toUpperCase()),
        ),
      ),
      // Divider
      React.createElement(View, { style: styles.divider }),
      // Table header
      items.length > 0
        ? React.createElement(
            View,
            null,
            React.createElement(
              View,
              { style: styles.tableHeader },
              React.createElement(Text, { style: styles.colDescription }, 'Description'),
              React.createElement(Text, { style: styles.colQty }, 'Qty'),
              React.createElement(Text, { style: styles.colUnitPrice }, 'Unit Price'),
              React.createElement(Text, { style: styles.colTotal }, 'Total'),
            ),
            ...items.map((item) =>
              React.createElement(
                View,
                { key: item.id, style: styles.tableRow },
                React.createElement(Text, { style: styles.colDescription }, item.description),
                React.createElement(Text, { style: styles.colQty }, String(item.quantity)),
                React.createElement(
                  Text,
                  { style: styles.colUnitPrice },
                  formatMoney(item.unitPriceCents, currency),
                ),
                React.createElement(
                  Text,
                  { style: styles.colTotal },
                  formatMoney(item.quantity * item.unitPriceCents, currency),
                ),
              ),
            ),
          )
        : React.createElement(
            View,
            { style: styles.tableRow },
            React.createElement(Text, { style: { color: '#888' } }, 'No items'),
          ),
      // Grand total
      React.createElement(
        View,
        { style: styles.totalRow },
        React.createElement(Text, { style: styles.totalLabel }, 'Grand Total:'),
        React.createElement(
          Text,
          { style: styles.totalAmount },
          formatMoney(invoice.totalCents, currency),
        ),
      ),
      // Footer
      React.createElement(
        Text,
        { style: styles.footer },
        `Generated by Cambodia SME Platform • Invoice #${invoiceNumber}`,
      ),
    ),
  )

  const buffer = await renderToBuffer(doc)
  return Buffer.from(buffer)
}
