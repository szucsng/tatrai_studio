import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { headers } from 'next/headers'

export async function GET(req: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers()
    })

    if (!session) {
      return NextResponse.json({ user: null }, { status: 401 })
    }

    // A role és a createdAt a saját User táblából jön, mert a better-auth
    // session csak az alap mezőket tartalmazza.
    const dbUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        emailVerified: true,
        image: true,
        role: true,
        createdAt: true,
      },
    })

    return NextResponse.json({
      user: dbUser ?? session.user,
      session: {
        expires: session.session.expiresAt
      }
    })
  } catch (error) {
    console.error('Session hiba:', error)
    return NextResponse.json({ user: null }, { status: 500 })
  }
}
