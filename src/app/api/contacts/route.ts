import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { createContact, getContacts } from '@/modules/suppliers/services/contact.service'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const orgId = (session.user as any).orgId
  const typeParam = req.nextUrl.searchParams.get('type')

  // Validate type param if provided
  const validTypes = ['supplier', 'buyer', 'both'] as const
  type ContactType = typeof validTypes[number]
  const type = validTypes.includes(typeParam as ContactType)
    ? (typeParam as ContactType)
    : undefined

  try {
    const contacts = await getContacts(orgId, type)
    return NextResponse.json(contacts)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const orgId = (session.user as any).orgId
  const body = await req.json()

  try {
    const contact = await createContact(body, orgId)
    return NextResponse.json(contact, { status: 201 })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 400 })
  }
}
