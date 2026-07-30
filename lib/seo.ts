/**
 * Centralised SEO constants for kafuideyinterviews.com
 *
 * Import `BASE_KEYWORDS` (shared across every page) and combine them with
 * page-specific keywords.  Import `PAGE_SEO` for the full per-page config.
 */

export const SITE_NAME = 'Kafui Dey Interviews'
export const SITE_URL  = 'https://kafuideyinterviews.com'
export const OG_IMAGE  = `${SITE_URL}/og-default.jpg`

/** Keywords that appear on every page */
export const BASE_KEYWORDS: string[] = [
  'Kafui Dey',
  'Kafui Dey Interviews',
  'Ghana interviews',
  'Ghanaian journalist',
  'Ghana broadcaster',
  'African journalism',
  'broadcast journalism',
  'Joy FM',
  'TV3 Ghana',
  'longform journalism',
  'African media',
]

/** Per-page SEO metadata */
export const PAGE_SEO = {
  home: {
    title:       'Kafui Dey — Conversations That Matter',
    description: "In-depth interviews with Ghana's most compelling voices in politics, entertainment, business, and culture.",
    keywords: [
      ...BASE_KEYWORDS,
      'media archive',
      'GTV Ghana',
      'Accra',
    ],
    canonical: SITE_URL,
  },

  about: {
    title:       'About',
    description: 'Learn about Kafui Dey — veteran Ghanaian journalist, broadcaster, and interviewer with over three decades in media.',
    keywords: [
      ...BASE_KEYWORDS,
      'about Kafui Dey',
      'Kafui Dey biography',
      'Ghana media personality',
      'Accra journalist',
      'GTV Ghana',
    ],
    canonical: `${SITE_URL}/about`,
  },

  blog: {
    title:       'Blog',
    description: 'Insights and stories from our interviews. Explore deeper conversations and key moments.',
    keywords: [
      ...BASE_KEYWORDS,
      'interview blog',
      'longform stories',
      'media analysis',
      'Ghana stories',
      'interview insights',
    ],
    canonical: `${SITE_URL}/blog`,
  },

  interviews: {
    title:       'All Interviews',
    description: "A library of in-depth conversations with Ghana's most compelling voices — in politics, entertainment, business, and culture.",
    keywords: [
      ...BASE_KEYWORDS,
      'conversation archive',
      'longform interview',
      'Ghana politics interview',
      'Ghana entertainment interview',
      'Ghana business interview',
    ],
    canonical: `${SITE_URL}/interviews`,
  },

  gallery: {
    title:       'Gallery',
    description: "A visual chronicle of Kafui Dey's career — from the studio to the field, across two decades of Ghanaian broadcasting.",
    keywords: [
      ...BASE_KEYWORDS,
      'photo gallery',
      'Ghana broadcasting',
      'media archive',
      'visual stories',
    ],
    canonical: `${SITE_URL}/gallery`,
  },

  testimonials: {
    title:       'Testimonials',
    description: 'Hear what guests, colleagues, and viewers say about their experience with Kafui Dey.',
    keywords: [
      ...BASE_KEYWORDS,
      'guest testimonials',
      'interview feedback',
      'media reviews',
      'broadcast endorsements',
    ],
    canonical: `${SITE_URL}/testimonials`,
  },

  contact: {
    title:       'Contact',
    description: 'Get in touch with Kafui Dey — for media enquiries, interview requests, collaborations, or general correspondence.',
    keywords: [
      ...BASE_KEYWORDS,
      'contact Kafui Dey',
      'media enquiries',
      'interview requests',
      'press contact',
      'collaboration enquiries',
    ],
    canonical: `${SITE_URL}/contact`,
  },

  members: {
    title:       'Members',
    description: 'Exclusive interviews and content for Patreon members. Join to unlock full archives, unedited transcripts, and early access.',
    keywords: [
      ...BASE_KEYWORDS,
      'Patreon members',
      'exclusive interviews',
      'behind the scenes',
      'member benefits',
      'premium content',
    ],
    canonical: `${SITE_URL}/members`,
  },
} satisfies Record<string, { title: string; description: string; keywords: string[]; canonical: string }>
