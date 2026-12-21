import { NextResponse } from 'next/server'
import { hashPassword, verifyPassword } from 'better-auth/crypto'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { headers } from 'next/headers'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function PATCH(request: Request) {
  try {
    const session = await auth.api.getSession({ headers: await headers() })

    if (!session?.user) {
      return NextResponse.json({ error: 'Nincs bejelentkezve' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({ where: { id: session.user.id } })
    if (!user) {
      return NextResponse.json({ error: 'A felhasználó nem található' }, { status: 404 })
    }

    const body = await request.json().catch(() => null)
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Érvénytelen kérés' }, { status: 400 })
    }

    const payload = body as Record<string, unknown>
    const newName = typeof payload.name === 'string' ? payload.name.trim() : null
    const newPassword = typeof payload.newPassword === 'string' ? payload.newPassword : ''
    const currentPassword = typeof payload.currentPassword === 'string' ? payload.currentPassword : ''

    let hasChanges = false

    if (newName !== null && newName !== user.name) {
      if (newName.length < 2 || newName.length > 120) {
        return NextResponse.json(
          { error: 'A név 2–120 karakter között legyen' },
          { status: 400 }
        )
      }
    }

    if (newPassword) {
      if (newPassword.length < 8) {
        return NextResponse.json(
          { error: 'Az új jelszónak legalább 8 karakter hosszúnak kell lennie' },
          { status: 400 }
        )
      }

      if (!currentPassword) {
        return NextResponse.json(
          { error: 'Add meg a jelenlegi jelszavadat' },
          { status: 400 }
        )
      }

      const account = await prisma.account.findFirst({
        where: { userId: user.id, providerId: 'credential' },
      })

      if (!account?.password) {
        return NextResponse.json(
          { error: 'Ehhez a fiókhoz nincs jelszó beállítva' },
          { status: 400 }
        )
      }

      const validPassword = await verifyPassword({
        password: currentPassword,
        hash: account.password,
      })

      if (!validPassword) {
        return NextResponse.json(
          { error: 'A jelenlegi jelszó nem megfelelő' },
          { status: 400 }
        )
      }

      const hashedPassword = await hashPassword(newPassword)
      await prisma.account.update({
        where: { id: account.id },
        data: { password: hashedPassword },
      })
      hasChanges = true
    }

    if (newName !== null && newName !== user.name) {
      await prisma.user.update({
        where: { id: user.id },
        data: { name: newName },
      })
      hasChanges = true
    }

    if (!hasChanges) {
      return NextResponse.json({ error: 'Nincs mit frissíteni' }, { status: 400 })
    }

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Profil frissítési hiba:', error)
    return NextResponse.json({ error: 'Hiba történt a profil frissítése során' }, { status: 500 })
  }
}
