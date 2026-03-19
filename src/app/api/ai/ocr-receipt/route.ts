import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { parseReceipt } from '@/modules/ai/services/vision.service'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { imageBase64 } = await request.json()
    if (!imageBase64 || typeof imageBase64 !== 'string') {
      return NextResponse.json({ error: 'Image required' }, { status: 400 })
    }

    const result = await parseReceipt(imageBase64)
    return NextResponse.json({ success: true, receipt: result })
  } catch (error) {
    console.error('OCR receipt error:', error)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
