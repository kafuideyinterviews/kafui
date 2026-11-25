/**
 * Shared cache tags for Sanity-backed pages.
 *
 * Time-based ISR is a 24h safety net only. Freshness comes from
 * POST /api/revalidate (Sanity webhook) calling revalidateTag().
 */
export const PAGE_REVALIDATE_SECONDS = 86_400

export const cacheTag = {
  interviews:    'interviews',
  interview:     (slug: string) => `interview:${slug}`,
  blog:          'blog',
  blogPost:      (slug: string) => `blog:${slug}`,
  siteSettings:  'siteSettings',
  gallery:       'gallery',
  testimonials:  'testimonials',
  milestones:    'milestones',
} as const
