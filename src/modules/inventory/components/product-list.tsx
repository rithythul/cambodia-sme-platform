'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/shared/empty-state'

interface Product {
  id: string
  name: string
  type: 'raw_material' | 'finished_good'
  unit: string
  currentStock: number
  reorderLevel: number | null
}

export function ProductList() {
  const t = useTranslations('inventory')
  const tEmpty = useTranslations('empty')

  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/products')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load products')
        return res.json()
      })
      .then((data) => {
        setProducts(data)
        setLoading(false)
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'An error occurred')
        setLoading(false)
      })
  }, [])

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-32 w-full rounded-lg" />
        ))}
      </div>
    )
  }

  if (error) {
    return <p className="text-destructive text-sm">{error}</p>
  }

  if (products.length === 0) {
    return <EmptyState message={tEmpty('inventory')} />
  }

  function isLowStock(product: Product) {
    return (
      product.reorderLevel !== null &&
      product.currentStock < product.reorderLevel
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {products.map((product) => (
        <Card key={product.id}>
          <CardHeader className="pb-2">
            <div className="flex items-start justify-between gap-2">
              <CardTitle className="text-base">{product.name}</CardTitle>
              <div className="flex flex-col items-end gap-1 shrink-0">
                <Badge variant="secondary" className="text-xs">
                  {product.type === 'raw_material'
                    ? t('rawMaterial')
                    : t('finishedGood')}
                </Badge>
                {isLowStock(product) && (
                  <Badge
                    variant="destructive"
                    className="text-xs bg-red-100 text-red-800 hover:bg-red-100"
                  >
                    {t('lowStock')}
                  </Badge>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {product.currentStock}{' '}
              <span className="text-sm font-normal text-muted-foreground">
                {product.unit}
              </span>
            </p>
            {product.reorderLevel !== null && (
              <p className="text-xs text-muted-foreground mt-1">
                {t('reorderLevel')}: {product.reorderLevel} {product.unit}
              </p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
