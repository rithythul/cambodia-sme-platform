'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/shared/empty-state'

interface BatchProduct {
  id: string
  name: string
  unit: string
}

interface BatchItem {
  quantity: number
  product: BatchProduct
}

interface Batch {
  id: string
  name: string | null
  date: string
  conversionRatio: number
  wastePercent: number
  notes: string | null
  inputs: BatchItem[]
  outputs: BatchItem[]
}

export function BatchList() {
  const t = useTranslations('processing')

  const [batches, setBatches] = useState<Batch[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/batches')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load batches')
        return res.json()
      })
      .then((data) => {
        setBatches(data)
        setLoading(false)
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'An error occurred')
        setLoading(false)
      })
  }, [])

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-32 w-full rounded-lg" />
        ))}
      </div>
    )
  }

  if (error) {
    return <p className="text-destructive text-sm">{error}</p>
  }

  if (batches.length === 0) {
    return <EmptyState message="No processing batches yet. Create your first batch." />
  }

  function summariseItems(items: BatchItem[]) {
    return items
      .map((item) => `${item.quantity} ${item.product.unit} ${item.product.name}`)
      .join(', ')
  }

  return (
    <div className="space-y-4">
      {batches.map((batch) => (
        <Card key={batch.id}>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">
                {batch.name ?? `Batch — ${new Date(batch.date).toLocaleDateString()}`}
              </CardTitle>
              <span className="text-xs text-muted-foreground">
                {new Date(batch.date).toLocaleDateString()}
              </span>
            </div>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <p>
              <span className="font-medium">{t('inputs')}:</span>{' '}
              {summariseItems(batch.inputs)}
            </p>
            <p>
              <span className="font-medium">{t('outputs')}:</span>{' '}
              {summariseItems(batch.outputs)}
            </p>
            <div className="flex gap-4 pt-1">
              <span className="text-muted-foreground">
                {t('conversionRatio')}: {batch.conversionRatio.toFixed(3)}
              </span>
              <span className="text-muted-foreground">
                {t('wastePercent')}: {batch.wastePercent.toFixed(1)}%
              </span>
            </div>
            {batch.notes && (
              <p className="text-muted-foreground text-xs">{batch.notes}</p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
