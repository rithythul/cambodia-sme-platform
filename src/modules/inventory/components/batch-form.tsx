'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

// Pure functions — inlined here to avoid pulling server-only Prisma code into the browser bundle
function calculateConversionRatio(totalInput: number, totalOutput: number): number {
  if (totalInput === 0) return 0
  return totalOutput / totalInput
}

function calculateWastePercent(totalInput: number, totalOutput: number): number {
  if (totalInput === 0) return 0
  return ((totalInput - totalOutput) / totalInput) * 100
}

interface Product {
  id: string
  name: string
  unit: string
}

interface BatchItem {
  productId: string
  quantity: string
}

function emptyItem(): BatchItem {
  return { productId: '', quantity: '' }
}

export function BatchForm() {
  const t = useTranslations('processing')
  const router = useRouter()

  const [batchName, setBatchName] = useState('')
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [notes, setNotes] = useState('')
  const [inputs, setInputs] = useState<BatchItem[]>([emptyItem()])
  const [outputs, setOutputs] = useState<BatchItem[]>([emptyItem()])
  const [products, setProducts] = useState<Product[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/products')
      .then((res) => res.json())
      .then((data: Product[]) => setProducts(data))
      .catch(() => {/* silently ignore product load failure */})
  }, [])

  function updateItem(
    list: BatchItem[],
    setList: (v: BatchItem[]) => void,
    index: number,
    field: keyof BatchItem,
    value: string,
  ) {
    const next = list.map((item, i) =>
      i === index ? { ...item, [field]: value } : item,
    )
    setList(next)
  }

  function addRow(setList: (v: BatchItem[]) => void, list: BatchItem[]) {
    setList([...list, emptyItem()])
  }

  function removeRow(
    list: BatchItem[],
    setList: (v: BatchItem[]) => void,
    index: number,
  ) {
    if (list.length === 1) return
    setList(list.filter((_, i) => i !== index))
  }

  // Compute preview values
  const totalInput = inputs.reduce((sum, i) => sum + (parseFloat(i.quantity) || 0), 0)
  const totalOutput = outputs.reduce((sum, o) => sum + (parseFloat(o.quantity) || 0), 0)
  const conversionRatio = calculateConversionRatio(totalInput, totalOutput)
  const wastePercent = calculateWastePercent(totalInput, totalOutput)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    const validInputs = inputs.filter((i) => i.productId && parseFloat(i.quantity) > 0)
    const validOutputs = outputs.filter((o) => o.productId && parseFloat(o.quantity) > 0)

    if (validInputs.length === 0) {
      setError('At least one valid input is required')
      return
    }
    if (validOutputs.length === 0) {
      setError('At least one valid output is required')
      return
    }

    setSubmitting(true)
    try {
      const body: Record<string, unknown> = {
        inputs: validInputs.map((i) => ({
          productId: i.productId,
          quantity: Math.round(parseFloat(i.quantity)),
        })),
        outputs: validOutputs.map((o) => ({
          productId: o.productId,
          quantity: Math.round(parseFloat(o.quantity)),
        })),
        date: new Date(date).toISOString(),
      }
      if (batchName.trim()) body.name = batchName.trim()
      if (notes.trim()) body.notes = notes.trim()

      const res = await fetch('/api/batches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error ?? 'Failed to create batch')
      }

      router.push('/business/processing')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      setSubmitting(false)
    }
  }

  function ItemRows({
    list,
    setList,
    label,
  }: {
    list: BatchItem[]
    setList: (v: BatchItem[]) => void
    label: string
  }) {
    return (
      <div className="space-y-2">
        <Label>{label}</Label>
        {list.map((item, idx) => (
          <div key={idx} className="flex gap-2 items-center">
            <select
              value={item.productId}
              onChange={(e) => updateItem(list, setList, idx, 'productId', e.target.value)}
              className="flex-1 min-h-[44px] rounded-md border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="">Select product</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.unit})
                </option>
              ))}
            </select>
            <Input
              type="number"
              min="1"
              step="1"
              value={item.quantity}
              onChange={(e) => updateItem(list, setList, idx, 'quantity', e.target.value)}
              placeholder="Qty"
              className="w-24 min-h-[44px]"
            />
            <Button
              type="button"
              variant="outline"
              className="min-h-[44px] px-2"
              onClick={() => removeRow(list, setList, idx)}
              disabled={list.length === 1}
              aria-label="Remove row"
            >
              ✕
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          className="min-h-[44px] w-full"
          onClick={() => addRow(setList, list)}
        >
          + Add row
        </Button>
      </div>
    )
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{t('newBatch')}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Batch name */}
          <div className="space-y-2">
            <Label htmlFor="batchName">{t('batchName')} (optional)</Label>
            <Input
              id="batchName"
              type="text"
              value={batchName}
              onChange={(e) => setBatchName(e.target.value)}
              placeholder={t('batchName')}
              className="min-h-[44px]"
            />
          </div>

          {/* Date */}
          <div className="space-y-2">
            <Label htmlFor="date">Date</Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="min-h-[44px]"
              required
            />
          </div>

          {/* Inputs */}
          <ItemRows list={inputs} setList={setInputs} label={t('inputs')} />

          {/* Outputs */}
          <ItemRows list={outputs} setList={setOutputs} label={t('outputs')} />

          {/* Preview */}
          {(totalInput > 0 || totalOutput > 0) && (
            <div className="rounded-md bg-muted p-4 space-y-1 text-sm">
              <p>
                <span className="font-medium">{t('conversionRatio')}:</span>{' '}
                {conversionRatio.toFixed(3)}
              </p>
              <p>
                <span className="font-medium">{t('wastePercent')}:</span>{' '}
                {wastePercent.toFixed(1)}%
              </p>
            </div>
          )}

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">{t('notes')} (optional)</Label>
            <Input
              id="notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t('notes')}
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
            {submitting ? 'Saving...' : t('newBatch')}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
