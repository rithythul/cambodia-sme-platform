import { prisma } from '@/lib/db'

interface LoanScoreInput {
  orgId: string
}

interface LoanScoreResult {
  score: number // 0-100
  breakdown: {
    transactionConsistency: number // 0-30
    revenueGrowth: number // 0-20
    profitMargin: number // 0-20
    recordCompleteness: number // 0-15
    noAnomalies: number // 0-15
  }
  factors: string[]
  eligible: boolean
}

export async function calculateLoanScore(input: LoanScoreInput): Promise<LoanScoreResult> {
  const { orgId } = input
  
  // Get last 3 months of transactions
  const threeMonthsAgo = new Date()
  threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3)
  
  const transactions = await prisma.transaction.findMany({
    where: {
      orgId,
      date: { gte: threeMonthsAgo },
    },
    include: { category: true },
  })
  
  const factors: string[] = []
  let transactionConsistency = 0
  let revenueGrowth = 0
  let profitMargin = 0
  let recordCompleteness = 0
  let noAnomalies = 15
  
  // 1. Transaction consistency (30 pts) - regular logging
  const daysWithTransactions = new Set(
    transactions.map(t => t.date.toISOString().split('T')[0])
  ).size
  if (daysWithTransactions >= 60) {
    transactionConsistency = 30
    factors.push('✓ Regular transaction logging (60+ days)')
  } else if (daysWithTransactions >= 30) {
    transactionConsistency = 20
    factors.push('○ Moderate logging frequency')
  } else {
    transactionConsistency = Math.round(daysWithTransactions / 2)
    factors.push('⚠ Need more transaction history')
  }
  
  // 2. Revenue growth (20 pts)
  const incomeTransactions = transactions.filter(t => t.type === 'income')
  const totalIncome = incomeTransactions.reduce((sum, t) => sum + t.amountCents, 0)
  if (totalIncome > 0) {
    revenueGrowth = Math.min(20, Math.round(totalIncome / 100000)) // $1000 = 1pt
    if (revenueGrowth >= 15) factors.push('✓ Strong revenue')
  }
  
  // 3. Profit margin (20 pts)
  const expenseTransactions = transactions.filter(t => t.type === 'expense')
  const totalExpense = expenseTransactions.reduce((sum, t) => sum + t.amountCents, 0)
  if (totalIncome > 0) {
    const margin = (totalIncome - totalExpense) / totalIncome
    profitMargin = Math.round(margin * 20)
    if (margin > 0.2) factors.push('✓ Healthy profit margin')
    else if (margin > 0) factors.push('○ Low profit margin')
    else factors.push('⚠ Expenses exceed income')
  }
  
  // 4. Record completeness (15 pts)
  const withCategory = transactions.filter(t => t.categoryId).length
  const withDescription = transactions.filter(t => t.description).length
  const completeness = (withCategory + withDescription) / (transactions.length * 2)
  recordCompleteness = Math.round(completeness * 15)
  if (completeness > 0.8) factors.push('✓ Complete records')
  
  // 5. No anomalies (15 pts) - check for suspicious patterns
  // For now, assume no anomalies; anomaly detection would flag this
  if (transactions.length > 10) {
    // Check for very large transactions
    const avgAmount = (totalIncome + totalExpense) / transactions.length
    const largeTx = transactions.filter(t => t.amountCents > avgAmount * 10)
    if (largeTx.length > 3) {
      noAnomalies = 5
      factors.push('⚠ Some unusual transaction sizes')
    }
  }
  
  const score = Math.min(100,
    transactionConsistency + revenueGrowth + profitMargin + recordCompleteness + noAnomalies
  )
  
  return {
    score,
    breakdown: {
      transactionConsistency,
      revenueGrowth,
      profitMargin,
      recordCompleteness,
      noAnomalies,
    },
    factors,
    eligible: score >= 60,
  }
}
