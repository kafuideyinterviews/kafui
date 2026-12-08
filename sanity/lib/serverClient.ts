import 'server-only'
import { draftMode } from 'next/headers'
import { createClient } from 'next-sanity'
import { projectId, dataset, apiVersion, client } from './client'
import { PAGE_REVALIDATE_SECONDS } from '@/lib/cache'

// ── Preview client (bypasses CDN — sees draft documents) ─────────────────────
// Only use if SANITY_API_TOKEN is available, otherwise fall back to CDN client
const previewClient = process.env.SANITY_API_TOKEN
  ? createClient({
      projectId,
      dataset,
      apiVersion,
      useCdn:      false,
      perspective: 'previewDrafts',
      token:       process.env.SANITY_API_TOKEN,
    })
  : client // Fallback to CDN client if no token available

// ── Auto-select client based on Next.js Draft Mode ───────────────────────────
export async function getClient() {
  const draft = await draftMode()
  return draft.isEnabled && process.env.SANITY_API_TOKEN ? previewClient : client
}

// ── Typed fetch helper ────────────────────────────────────────────────────────
export async function sanityFetch<T>({
  query,
  params = {},
  tags,
}: {
  query:   string
  params?: Record<string, unknown>
  tags?:   string[]
}): Promise<T> {
  const draft = await draftMode()
  const isDraft = draft.isEnabled && Boolean(process.env.SANITY_API_TOKEN)

  // Draft Mode and local dev always hit live Sanity.
  // Production caches until revalidateTag() after a Studio publish.
  if (isDraft || process.env.NODE_ENV === 'development') {
    const c = isDraft ? previewClient : client
    return c.fetch<T>(query, params, { cache: 'no-store' })
  }

  // Bypass Sanity's CDN so a cache miss after publish is never a stale API response.
  const live = createClient({
    projectId,
    dataset,
    apiVersion,
    useCdn: false,
  })

  // Tag-only Data Cache: no timer writes. revalidateTag() after publish
  // is what refreshes. Fall back to the 24h page TTL if a caller omits tags.
  return live.fetch<T>(query, params, {
    next: tags?.length
      ? { tags }
      : { revalidate: PAGE_REVALIDATE_SECONDS },
  })
}
