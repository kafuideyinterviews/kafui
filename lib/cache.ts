/**
 * Shared cache tags for Sanity-backed pages.
 *
 * 2-minute ISR so new Studio publishes appear quickly even if the
 * webhook is missing. On-demand revalidateTag() still wins immediately.
 */
export const PAGE_REVALIDATE_SECONDS = 120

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
