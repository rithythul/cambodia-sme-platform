import { prisma } from '@/lib/db'
import {
  CreateBatchSchema,
  type CreateBatch,
} from '../schemas/batch'

/**
 * Pure function: calculates conversion ratio (output / input).
 * Returns 0 if input is 0.
 */
export function calculateConversionRatio(
  totalInput: number,
  totalOutput: number,
): number {
  if (totalInput === 0) {
    return 0
  }
  return totalOutput / totalInput
}

/**
 * Pure function: calculates waste percentage ((input - output) / input * 100).
 * Returns 0 if input is 0.
 */
export function calculateWastePercent(
  totalInput: number,
  totalOutput: number,
): number {
  if (totalInput === 0) {
    return 0
  }
  return ((totalInput - totalOutput) / totalInput) * 100
}

/**
 * Creates a processing batch with inputs/outputs, deducts input stock, adds output stock,
 * and creates stock movements — all inside a single Prisma $transaction.
 */
export async function createBatch(data: CreateBatch, orgId: string) {
  const validated = CreateBatchSchema.parse(data)

  // Calculate totals
  const totalInput = validated.inputs.reduce((sum, item) => sum + item.quantity, 0)
  const totalOutput = validated.outputs.reduce((sum, item) => sum + item.quantity, 0)

  const conversionRatio = calculateConversionRatio(totalInput, totalOutput)
  const wastePercent = calculateWastePercent(totalInput, totalOutput)

  return prisma.$transaction(async (tx) => {
    // Create the batch
    const batch = await tx.processingBatch.create({
      data: {
        name: validated.name ?? null,
        date: validated.date,
        conversionRatio,
        wastePercent,
        notes: validated.notes ?? null,
        orgId,
      },
    })

    // Process inputs: deduct from stock and create batch inputs
    for (const input of validated.inputs) {
      // Create batch input record
      await tx.batchInput.create({
        data: {
          quantity: input.quantity,
          productId: input.productId,
          batchId: batch.id,
        },
      })

      // Deduct from product stock
      await tx.product.update({
        where: { id: input.productId },
        data: { currentStock: { decrement: input.quantity } },
      })

      // Create stock movement (out)
      await tx.stockMovement.create({
        data: {
          type: 'out',
          quantity: input.quantity,
          productId: input.productId,
          batchId: batch.id,
          orgId,
        },
      })
    }

    // Process outputs: add to stock and create batch outputs
    for (const output of validated.outputs) {
      // Create batch output record
      await tx.batchOutput.create({
        data: {
          quantity: output.quantity,
          productId: output.productId,
          batchId: batch.id,
        },
      })

      // Add to product stock
      await tx.product.update({
        where: { id: output.productId },
        data: { currentStock: { increment: output.quantity } },
      })

      // Create stock movement (in)
      await tx.stockMovement.create({
        data: {
          type: 'in',
          quantity: output.quantity,
          productId: output.productId,
          batchId: batch.id,
          orgId,
        },
      })
    }

    return batch
  })
}

/**
 * Returns all batches for the given org with inputs/outputs including product names.
 */
export async function getBatches(orgId: string) {
  return prisma.processingBatch.findMany({
    where: { orgId },
    include: {
      inputs: {
        include: {
          product: {
            select: {
              id: true,
              name: true,
              unit: true,
            },
          },
        },
      },
      outputs: {
        include: {
          product: {
            select: {
              id: true,
              name: true,
              unit: true,
            },
          },
        },
      },
    },
    orderBy: { date: 'desc' },
  })
}
