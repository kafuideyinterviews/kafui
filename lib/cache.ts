/**
 * Shared cache tags for Sanity-backed pages.
 *
 * 24-hour ISR safety net only. Studio publish (and the Sanity webhook)
 * call revalidateTag() immediately, so editors do not wait. Hourly
 * rebuilds were still ~6–7k write units/day on Hobby.
 */
export const PAGE_REVALIDATE_SECONDS = 86400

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
