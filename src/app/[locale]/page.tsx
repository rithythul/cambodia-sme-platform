import { getTranslations } from 'next-intl/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { getTransactions, getPnlSummary } from '@/modules/bookkeeping/services/transaction.service'
import { getProducts } from '@/modules/inventory/services/product.service'
import { getInvoices } from '@/modules/invoicing/services/invoice.service'
import { calculateLoanScore } from '@/modules/intelligence/services/loan-score.service'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'dashboard' })
  
  const session = await getServerSession(authOptions)
  const orgId = (session?.user as any)?.orgId
  
  if (!orgId) {
    return <div>Please log in to view your dashboard</div>
  }
  
  // Fetch data
  const [transactions, products, invoices, loanScore] = await Promise.all([
    getTransactions(orgId, { limit: 30 }),
    getProducts(orgId),
    getInvoices(orgId),
    calculateLoanScore({ orgId }).catch(() => null),
  ])
  
  const pnl = getPnlSummary(transactions)
  const overdueInvoices = invoices.filter(i => i.status === 'overdue')
  const lowStockProducts = products.filter(p => 
    p.reorderLevel !== null && p.currentStock <= p.reorderLevel
  )
  
  // Urgent items
  const urgentItems = [
    ...(overdueInvoices.length > 0 ? [{ type: 'invoice', message: `${overdueInvoices.length} overdue invoice(s)`, severity: 'high' }] : []),
    ...(lowStockProducts.length > 0 ? [{ type: 'stock', message: `${lowStockProducts.length} low stock item(s)`, severity: 'medium' }] : []),
  ]
  
  return (
    <div className="space-y-6">
      {/* Urgent Section */}
      {urgentItems.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold mb-3">{t('urgentActions')}</h2>
          <div className="grid gap-3">
            {urgentItems.map((item, i) => (
              <Card key={i} className={item.severity === 'high' ? 'border-red-300 bg-red-50' : 'border-yellow-300 bg-yellow-50'}>
                <CardContent className="py-3">
                  <div className="flex items-center gap-2">
                    <Badge variant={item.severity === 'high' ? 'destructive' : 'secondary'}>
                      {item.type}
                    </Badge>
                    <span>{item.message}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}
      
      {/* Metrics Section */}
      <section>
        <h2 className="text-lg font-semibold mb-3">{t('keyMetrics')}</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Net Profit</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                ${((pnl.netProfitCents) / 100).toFixed(2)}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Income</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                ${(pnl.totalIncomeCents / 100).toFixed(2)}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Expenses</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                ${(pnl.totalExpenseCents / 100).toFixed(2)}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Loan Score</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {loanScore ? `${loanScore.score}/100` : '—'}
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
      
      {/* Quick Actions */}
      <section>
        <h2 className="text-lg font-semibold mb-3">Quick Actions</h2>
        <div className="flex flex-wrap gap-2">
          <a href={`/${locale}/business/transactions/new`} className="inline-flex items-center rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground">
            + Transaction
          </a>
          <a href={`/${locale}/business/invoices/new`} className="inline-flex items-center rounded-md bg-secondary px-4 py-2 text-sm">
            + Invoice
          </a>
          <a href={`/${locale}/business/inventory/new`} className="inline-flex items-center rounded-md bg-secondary px-4 py-2 text-sm">
            + Product
          </a>
        </div>
      </section>
    </div>
  )
}
