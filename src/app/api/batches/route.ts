import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { createBatch, getBatches } from '@/modules/inventory/services/batch.service'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const orgId = (session.user as any).orgId
  const batches = await getBatches(orgId)
  return NextResponse.json(batches)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
  const orgId = (session.user as any).orgId
  const body = await req.json()
  try {
    const batch = await createBatch(body, orgId)
    return NextResponse.json(batch, { status: 201 })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }
}
