import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath, revalidateTag } from 'next/cache'
import { createHmac, timingSafeEqual } from 'crypto'
import { cacheTag } from '@/lib/cache'

/**
 * Sanity webhook → Next.js on-demand revalidation.
 *
 * Configure at https://www.sanity.io/manage → API → Webhooks:
 *
 *   URL:    https://kafuideyinterviews.com/api/revalidate?secret=SANITY_WEBHOOK_SECRET
 *   Method: POST
 *   API version: 2021-03-25 (or later, GROQ-powered)
 *
 *   Filter:
 *     _type in [
 *       "interview", "blog", "siteSettings",
 *       "galleryImage", "galleryCategory",
 *       "testimonial", "milestone"
 *     ]
 *
 *   Projection:
 *     { _type, slug }
 *
 *   Trigger: Create, Update, Delete
 *   Secret:  same value as SANITY_WEBHOOK_SECRET
 */

const WEBHOOK_SECRET = process.env.SANITY_WEBHOOK_SECRET ?? ''

function safeEqual(a: string, b: string): boolean {
  const aBuf = Buffer.from(a)
  const bBuf = Buffer.from(b)
  if (aBuf.length !== bBuf.length) return false
  try {
    return timingSafeEqual(aBuf, bBuf)
  } catch {
    return false
  }
}

/** Sanity GROQ webhooks sign `${timestamp}.${body}` and send `t=…,v1=…`. */
function verifySanitySignature(body: string, signature: string, secret: string): boolean {
  const parsed: Record<string, string> = {}
  for (const part of signature.split(',')) {
    const eq = part.indexOf('=')
    if (eq === -1) continue
    parsed[part.slice(0, eq).trim()] = part.slice(eq + 1).trim()
  }

  const timestamp = parsed.t
  const v1 = parsed.v1
  if (timestamp && v1) {
    const expected = createHmac('sha256', secret)
      .update(`${timestamp}.${body}`)
      .digest('hex')
    return safeEqual(expected, v1)
  }

  // Legacy `sha256=<hex>` fallback
  if (signature.startsWith('sha256=')) {
    const expected = createHmac('sha256', secret).update(body).digest('hex')
    return safeEqual(`sha256=${expected}`, signature)
  }

  return false
}

function isStudioOrigin(request: NextRequest): boolean {
  const origin = (request.headers.get('origin') ?? '').replace(/\/$/, '')
  const site = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://kafuideyinterviews.com').replace(/\/$/, '')
  return origin === site || origin === 'http://localhost:3000' || origin === 'http://127.0.0.1:3000'
}

function isAuthorized(request: NextRequest, body: string): boolean {
  if (
    request.headers.get('x-studio-revalidate') === '1' &&
    isStudioOrigin(request)
  ) {
    return true
  }

  if (!WEBHOOK_SECRET) return false

  const querySecret = request.nextUrl.searchParams.get('secret')
  if (querySecret && safeEqual(querySecret, WEBHOOK_SECRET)) return true

  const signature = request.headers.get('sanity-webhook-signature')
  if (signature && verifySanitySignature(body, signature, WEBHOOK_SECRET)) return true

  return false
}

type WebhookPayload = {
  _type?: string
  slug?: { current?: string } | string | null
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const body = await request.text()

  if (!isAuthorized(request, body)) {
    return NextResponse.json({ message: 'Invalid signature' }, { status: 401 })
  }

  let payload: WebhookPayload
  try {
    payload = JSON.parse(body)
  } catch {
    return NextResponse.json({ message: 'Invalid JSON' }, { status: 400 })
  }

  const { _type, slug } = payload
  const slugCurrent = typeof slug === 'string' ? slug : slug?.current

  try {
    switch (_type) {
      case 'interview': {
        revalidateTag(cacheTag.interviews)
        if (slugCurrent) {
          revalidateTag(cacheTag.interview(slugCurrent))
          revalidatePath(`/interviews/${slugCurrent}`)
        }
        revalidatePath('/interviews')
        revalidatePath('/')
        break
      }

      case 'blog': {
        revalidateTag(cacheTag.blog)
        if (slugCurrent) {
          revalidateTag(cacheTag.blogPost(slugCurrent))
          revalidatePath(`/blog/${slugCurrent}`)
        }
        revalidatePath('/blog')
        revalidatePath('/')
        break
      }

      case 'galleryImage':
      case 'galleryCategory': {
        revalidateTag(cacheTag.gallery)
        revalidatePath('/gallery')
        break
      }

      case 'testimonial': {
        revalidateTag(cacheTag.testimonials)
        revalidatePath('/testimonials')
        break
      }

      case 'milestone': {
        revalidateTag(cacheTag.milestones)
        revalidatePath('/about')
        break
      }

      case 'siteSettings': {
        revalidateTag(cacheTag.siteSettings)
        revalidatePath('/about')
        revalidatePath('/')
        break
      }

      default: {
        // Unknown type: do not invalidate the whole layout.
        return NextResponse.json({
          revalidated: false,
          skipped:     'unknown-type',
          type:        _type ?? null,
        })
      }
    }

    return NextResponse.json({
      revalidated: true,
      type:        _type,
      slug:        slugCurrent ?? null,
      now:         Date.now(),
    })
  } catch (err) {
    console.error('[Revalidation error]', err)
    return NextResponse.json(
      { message: 'Revalidation failed', error: String(err) },
      { status: 500 },
    )
  }
}
