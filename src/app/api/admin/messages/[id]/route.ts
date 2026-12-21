import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { headers } from 'next/headers'

export const dynamic = 'force-dynamic'

async function requireAdmin() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    return { error: NextResponse.json({ error: 'Nincs bejelentkezve' }, { status: 401 }) }
  }

  const user = await prisma.user.findUnique({ where: { id: session.user.id } })
  if (!user || user.role !== 'admin') {
    return { error: NextResponse.json({ error: 'Forbidden' }, { status: 403 }) }
  }

  return { user }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authResult = await requireAdmin()
    if (authResult.error) return authResult.error

    const { id } = await context.params
    const body = await request.json().catch(() => null)

    if (!body || typeof body.read !== 'boolean') {
      return NextResponse.json({ error: 'Érvénytelen kérés' }, { status: 400 })
    }

    const message = await prisma.contactMessage.update({
      where: { id },
      data: { read: body.read },
    })

    return NextResponse.json(message)
  } catch (error) {
    console.error('Hiba az üzenet frissítése során:', error)
    return NextResponse.json({ error: 'Hiba az üzenet frissítése során' }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authResult = await requireAdmin()
    if (authResult.error) return authResult.error

    const { id } = await context.params
    await prisma.contactMessage.delete({ where: { id } })

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Hiba az üzenet törlése során:', error)
    return NextResponse.json({ error: 'Hiba az üzenet törlése során' }, { status: 500 })
  }
}
