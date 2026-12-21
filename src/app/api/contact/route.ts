import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sendContactNotification } from '@/lib/email'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const WINDOW_MS = 10 * 60 * 1000
const MAX_PER_WINDOW = 5
const submissions = new Map<string, number[]>()

function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) return forwarded.split(',')[0].trim()
  return request.headers.get('x-real-ip') || 'unknown'
}

function isRateLimited(ip: string): boolean {
  const now = Date.now()
  const recent = (submissions.get(ip) ?? []).filter((time) => now - time < WINDOW_MS)

  if (submissions.size > 5000) {
    for (const [key, times] of submissions) {
      if (!times.some((time) => now - time < WINDOW_MS)) submissions.delete(key)
    }
  }

  if (recent.length >= MAX_PER_WINDOW) {
    submissions.set(ip, recent)
    return true
  }

  recent.push(now)
  submissions.set(ip, recent)
  return false
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null)

    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Érvénytelen kérés.' }, { status: 400 })
    }

    const payload = body as Record<string, unknown>

    // Honeypot: a rejtett mezőt csak robotok töltik ki.
    if (typeof payload.website === 'string' && payload.website.trim() !== '') {
      return NextResponse.json({ ok: true })
    }

    const name = String(payload.name ?? '').trim()
    const email = String(payload.email ?? '').trim()
    const subject = String(payload.subject ?? '').trim()
    const message = String(payload.message ?? '').trim()

    if (name.length < 2 || name.length > 120) {
      return NextResponse.json(
        { error: 'Add meg a nevedet (2–120 karakter).' },
        { status: 400 }
      )
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 190) {
      return NextResponse.json(
        { error: 'Adj meg egy érvényes e-mail címet.' },
        { status: 400 }
      )
    }

    if (subject.length > 160) {
      return NextResponse.json({ error: 'A tárgy legfeljebb 160 karakter lehet.' }, { status: 400 })
    }

    if (message.length < 10 || message.length > 5000) {
      return NextResponse.json(
        { error: 'Az üzenet 10–5000 karakter között legyen.' },
        { status: 400 }
      )
    }

    const ip = getClientIp(request)
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: 'Túl sok üzenetet küldtél egymás után. Próbáld újra néhány perc múlva.' },
        { status: 429 }
      )
    }

    const saved = await prisma.contactMessage.create({
      data: {
        name,
        email,
        subject: subject || null,
        message,
      },
    })

    // E-mail értesítő csak akkor megy ki, ha az SMTP be van állítva.
    // Az üzenet ettől függetlenül elmentődött az admin felületre.
    sendContactNotification({
      name,
      email,
      subject: subject || null,
      message,
    }).catch((mailError) => {
      console.error('Kapcsolat e-mail értesítő hiba:', mailError)
    })

    return NextResponse.json({ ok: true, id: saved.id })
  } catch (error) {
    console.error('Kapcsolat API hiba:', error)
    return NextResponse.json(
      { error: 'Most nem sikerült elküldeni az üzenetet. Próbáld újra, vagy írj e-mailt: info@tatraistudio.hu' },
      { status: 500 }
    )
  }
}
