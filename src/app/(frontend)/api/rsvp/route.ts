import { randomUUID } from 'node:crypto'
import { getPayload } from 'payload'
import config from '@payload-config'

export const dynamic = 'force-dynamic'

const headers = { 'Cache-Control': 'no-store' }
const reply = (data: unknown, status = 200) => Response.json(data, { status, headers })

const wardrobes = ['women', 'men'] as const
type Wardrobe = (typeof wardrobes)[number]
const statuses = ['attending', 'unable', 'pending'] as const
type Status = (typeof statuses)[number]
const sessions = ['11:00 AM', '1:00 PM'] as const
const outfitColors = ['original', 'Sage', 'Dusty rose', 'Lilac', 'Peach', 'Teal', 'Midnight'] as const
const outfitLimit: Record<Wardrobe, number> = { women: 6, men: 3 }

type AvatarInput = {
  wardrobe: Wardrobe
  body: number
  outfit: number
  face: number
  hair: number
  accessory: number
  outfitColor: (typeof outfitColors)[number]
}

type StoredRsvp = {
  id: string | number
  name: string
  status: string
  pax?: number | null
  session?: string | null
  wish?: string | null
  avatar: AvatarInput
  editToken?: string | null
}

type PublicRsvp = {
  id: string | number
  name: string
  status: Status
  wish: string
  avatar: AvatarInput
}

type SubmittedRsvp = PublicRsvp & {
  pax: number
  session: string
}

const maxBody = 16 * 1024

function readAvatar(value: unknown): AvatarInput | null {
  if (!value || typeof value !== 'object') return null
  const raw = value as Record<string, unknown>
  if (!wardrobes.includes(raw.wardrobe as Wardrobe)) return null
  const wardrobe = raw.wardrobe as Wardrobe
  const pick = (key: string, max: number) => {
    const candidate = raw[key]
    return typeof candidate === 'number' && Number.isInteger(candidate) && candidate >= 0 && candidate <= max
      ? candidate
      : null
  }
  const body = pick('body', 4)
  const outfit = pick('outfit', outfitLimit[wardrobe])
  const face = pick('face', 2)
  const hair = pick('hair', 5)
  const accessory = pick('accessory', 3)
  if (body === null || outfit === null || face === null || hair === null || accessory === null) return null
  if (!outfitColors.includes(raw.outfitColor as (typeof outfitColors)[number])) return null
  return {
    wardrobe,
    body,
    outfit,
    face,
    hair,
    accessory,
    outfitColor: raw.outfitColor as (typeof outfitColors)[number],
  }
}

function readName(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const name = value.trim()
  return name.length >= 1 && name.length <= 80 ? name : null
}

function readStatus(value: unknown): Status | null {
  return typeof value === 'string' && statuses.includes(value as Status) ? (value as Status) : null
}

function readPax(value: unknown): number | null {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 10 ? value : null
}

function readSession(value: unknown): (typeof sessions)[number] | null {
  return typeof value === 'string' && sessions.includes(value as (typeof sessions)[number])
    ? (value as (typeof sessions)[number])
    : null
}

function readWish(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const wish = value.trim()
  return wish.length <= 350 ? wish : null
}

function toPublic(doc: StoredRsvp): PublicRsvp {
  return {
    id: doc.id,
    name: doc.name,
    status: doc.status as Status,
    wish: doc.wish ?? '',
    avatar: doc.avatar,
  }
}

function toSubmitted(doc: StoredRsvp): SubmittedRsvp {
  return {
    ...toPublic(doc),
    pax: doc.pax ?? 1,
    session: doc.session ?? '11:00 AM',
  }
}

export async function GET() {
  try {
    const payload = await getPayload({ config })
    const list = await payload.find({
      collection: 'rsvps',
      context: { rsvpSubmission: true },
      depth: 0,
      limit: 200,
      overrideAccess: false,
      sort: '-createdAt',
      where: { status: { equals: 'attending' } },
    })
    return reply({ guests: list.docs.map((doc) => toPublic(doc as unknown as StoredRsvp)) })
  } catch {
    return reply({ error: 'The guest list couldn’t load. Please try again.' }, 503)
  }
}

export async function POST(request: Request) {
  if (request.headers.get('sec-fetch-site') === 'cross-site') {
    return reply({ error: 'Send your RSVP directly from the invitation.' }, 403)
  }
  if (Number(request.headers.get('content-length')) > maxBody) {
    return reply({ error: 'That RSVP is too large.' }, 413)
  }

  let raw: string
  try {
    raw = await request.text()
  } catch {
    return reply({ error: 'Send a valid RSVP.' }, 400)
  }
  if (new TextEncoder().encode(raw).length > maxBody) {
    return reply({ error: 'That RSVP is too large.' }, 413)
  }

  let body: Record<string, unknown>
  try {
    body = JSON.parse(raw)
  } catch {
    return reply({ error: 'Send a valid RSVP.' }, 400)
  }
  if (!body || typeof body !== 'object') return reply({ error: 'Send a valid RSVP.' }, 400)
  if (typeof body.website === 'string' && body.website.trim()) return reply({ error: 'Send a valid RSVP.' }, 400)

  const name = readName(body.name)
  if (!name) return reply({ error: 'Add your name (80 characters or fewer).' }, 400)

  const avatar = readAvatar(body.avatar)
  if (!avatar) return reply({ error: 'Choose a valid character design.' }, 400)

  const hasIdentity = body.id !== undefined || body.editToken !== undefined
  const editToken = typeof body.editToken === 'string' ? body.editToken : ''
  const rawId =
    typeof body.id === 'number'
      ? body.id
      : typeof body.id === 'string' && body.id.trim()
        ? Number(body.id)
        : Number.NaN
  if (hasIdentity && (!Number.isSafeInteger(rawId) || !editToken)) {
    return reply({ error: 'That RSVP couldn’t be verified. Please refresh and try again.' }, 400)
  }

  const status = body.status === undefined ? null : readStatus(body.status)
  if (body.status !== undefined && !status) return reply({ error: 'Choose a valid attendance option.' }, 400)

  const pax = body.pax === undefined ? null : readPax(body.pax)
  if (body.pax !== undefined && pax === null) return reply({ error: 'Choose between 1 and 10 guests.' }, 400)

  const session = body.session === undefined ? null : readSession(body.session)
  if (body.session !== undefined && !session) return reply({ error: 'Choose a valid session.' }, 400)

  const wish = body.wish === undefined ? null : readWish(body.wish)
  if (body.wish !== undefined && wish === null) {
    return reply({ error: 'Keep your wish at 350 characters or fewer.' }, 400)
  }

  try {
    const payload = await getPayload({ config })
    const context = { rsvpSubmission: true }

    if (hasIdentity) {
      const found = await payload.find({
        collection: 'rsvps',
        context,
        depth: 0,
        limit: 1,
        overrideAccess: false,
        where: { id: { equals: rawId } },
      })
      const stored = found.docs[0] as unknown as StoredRsvp | undefined
      if (!stored || stored.editToken !== editToken) {
        return reply({ error: 'Your saved RSVP is no longer available. Please try again.' }, 410)
      }

      const data: Record<string, unknown> = { name, avatar }
      if (status) data.status = status
      if (pax !== null) data.pax = pax
      if (session) data.session = session
      if (wish !== null) data.wish = wish

      const updated = await payload.update({
        collection: 'rsvps',
        context,
        data: data as never,
        depth: 0,
        id: rawId,
        overrideAccess: false,
      })
      return reply({ rsvp: toSubmitted(updated as unknown as StoredRsvp) })
    }

    const created = await payload.create({
      collection: 'rsvps',
      context,
      data: {
        name,
        status: status ?? 'pending',
        pax: pax ?? 1,
        session: session ?? '11:00 AM',
        wish: wish ?? '',
        avatar,
        editToken: randomUUID(),
      },
      depth: 0,
      overrideAccess: false,
    })
    const stored = created as unknown as StoredRsvp
    return reply({ rsvp: toSubmitted(stored), editToken: stored.editToken }, 201)
  } catch {
    return reply({ error: 'Your RSVP couldn’t be saved. Please try again.' }, 500)
  }
}
