'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

type ProductType = 'raw_material' | 'finished_good'
type Unit = 'kg' | 'ton' | 'bag' | 'piece' | 'liter'

export function ProductForm() {
  const t = useTranslations('inventory')
  const router = useRouter()

  const [name, setName] = useState('')
  const [type, setType] = useState<ProductType>('raw_material')
  const [unit, setUnit] = useState<Unit>('kg')
  const [currentStock, setCurrentStock] = useState('0')
  const [reorderLevel, setReorderLevel] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    if (!name.trim()) {
      setError('Product name is required')
      return
    }

    setSubmitting(true)
    try {
      const body: Record<string, unknown> = {
        name: name.trim(),
        type,
        unit,
        currentStock: parseInt(currentStock, 10) || 0,
      }
      if (reorderLevel) {
        body.reorderLevel = parseInt(reorderLevel, 10)
      }

      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error ?? 'Failed to create product')
      }

      router.push('/business/inventory')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      setSubmitting(false)
    }
  }

  return (
    <Card className="max-w-lg mx-auto">
      <CardHeader>
        <CardTitle>{t('newProduct')}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Name */}
          <div className="space-y-2">
            <Label htmlFor="name">{t('name')}</Label>
            <Input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('name')}
              className="min-h-[44px]"
              required
            />
          </div>

          {/* Type */}
          <div className="space-y-2">
            <Label htmlFor="type">{t('type')}</Label>
            <select
              id="type"
              value={type}
              onChange={(e) => setType(e.target.value as ProductType)}
              className="w-full min-h-[44px] rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="raw_material">{t('rawMaterial')}</option>
              <option value="finished_good">{t('finishedGood')}</option>
            </select>
          </div>

          {/* Unit */}
          <div className="space-y-2">
            <Label htmlFor="unit">{t('unit')}</Label>
            <select
              id="unit"
              value={unit}
              onChange={(e) => setUnit(e.target.value as Unit)}
              className="w-full min-h-[44px] rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="kg">kg</option>
              <option value="ton">ton</option>
              <option value="bag">bag</option>
              <option value="piece">piece</option>
              <option value="liter">liter</option>
            </select>
          </div>

          {/* Initial stock */}
          <div className="space-y-2">
            <Label htmlFor="currentStock">{t('currentStock')}</Label>
            <Input
              id="currentStock"
              type="number"
              min="0"
              step="1"
              value={currentStock}
              onChange={(e) => setCurrentStock(e.target.value)}
              className="min-h-[44px]"
            />
          </div>

          {/* Reorder level */}
          <div className="space-y-2">
            <Label htmlFor="reorderLevel">{t('reorderLevel')} (optional)</Label>
            <Input
              id="reorderLevel"
              type="number"
              min="0"
              step="1"
              value={reorderLevel}
              onChange={(e) => setReorderLevel(e.target.value)}
              placeholder="—"
              className="min-h-[44px]"
            />
          </div>

          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}

          <Button
            type="submit"
            className="w-full min-h-[44px]"
            disabled={submitting}
          >
            {submitting ? 'Saving...' : t('newProduct')}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
