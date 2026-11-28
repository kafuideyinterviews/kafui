/**
 * Shared cache tags for Sanity-backed pages.
 *
 * 1-hour ISR safety net. Studio publish calls revalidateTag() immediately,
 * so editors do not wait. A short timer was rebuilding crawled pages all day
 * and spiking Hobby ISR Writes.
 */
export const PAGE_REVALIDATE_SECONDS = 3600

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
