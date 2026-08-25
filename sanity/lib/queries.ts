import { groq } from 'next-sanity'

// ── Shared image fragment ─────────────────────────────────────────────────────
// _id is required so @sanity/image-url can build CDN URLs correctly.
// url is fetched directly so components can use it without the builder.
const sanityImageFragment = groq`asset->{ _id, url, metadata { dimensions, lqip } }, alt`

const coverImageFragment  = groq`coverImage { ${sanityImageFragment} }`
const guestPhotoFragment  = groq`guestPhoto  { ${sanityImageFragment} }`
const storyBodyFragment   = groq`storyBody[] { ..., _type == "storyImage" => { ..., image { ${sanityImageFragment} } } }`

export const siteSettingsQuery = groq`
  *[_type == "siteSettings"][0] {
    heroHeadline,
    heroBio,
    heroSlides[] {
      _key,
      type,
      desktopVideoUrl,
      mobileVideoUrl,
      caption,
      image       { ${sanityImageFragment} },
      videoPoster { ${sanityImageFragment} },
    },
    aboutBio,
    aboutPhoto { ${sanityImageFragment} },
    patreonUrl, youtubeChannelUrl, spotifyUrl, applePodcastUrl, twitterHandle, instagramHandle, contactEmail,
  }
`

export const interviewsListQuery = groq`
  *[_type == "interview"] | order(publishedAt desc) {
    _id, title, slug, guest, guestTitle, excerpt,
    youtubeId, youtubeUrl, spotifyEpisodeId, applePodcastUrl, duration, publishedAt,
    category, tags, views,
    isPatreonOnly, patreonTier, featured,
    ${coverImageFragment}, ${guestPhotoFragment},
  }
`
export const mostPopularInterviewsQuery = groq`
  *[_type == "interview"] | order(coalesce(views, 0) desc) [0..9] {
    _id, title, slug, guest, publishedAt, views, category,
    ${coverImageFragment},
  }
`
export const featuredInterviewQuery = groq`
  *[_type == "interview" && featured == true] | order(publishedAt desc) [0] {
    _id, title, slug, guest, guestTitle, excerpt,
    openingQuote, youtubeId, publishedAt, category, tags, isPatreonOnly,
    ${coverImageFragment},
  }
`
export const featuredCarouselQuery = groq`
  *[_type == "interview" && featured == true] | order(publishedAt desc) [0..3] {
    _id, title, slug, guest, guestTitle, excerpt,
    openingQuote, youtubeId, publishedAt, category, tags, isPatreonOnly,
    ${coverImageFragment},
  }
`
export const interviewBySlugQuery = groq`
  *[_type == "interview" && slug.current == $slug][0] {
    _id, title, slug, guest, guestTitle, excerpt,
    youtubeUrl, youtubeId, spotifyEpisodeId, applePodcastUrl, duration, publishedAt, category, tags,
    isPatreonOnly, patreonTier, openingQuote, openingQuoteAttrib,
    seoTitle, seoDescription,
    ${coverImageFragment}, ${guestPhotoFragment},
    ${storyBodyFragment},
  }
`
export const relatedInterviewsQuery = groq`
  *[_type == "interview" && slug.current != $slug && category == $category]
  | order(publishedAt desc) [0..2] {
    _id, title, slug, guest, guestTitle, excerpt, youtubeId, publishedAt, category,
    ${coverImageFragment},
  }
`
export const latestInterviewsQuery = groq`
  *[_type == "interview"] | order(publishedAt desc) [0..5] {
    _id, title, slug, guest, guestTitle, excerpt,
    youtubeId, publishedAt, category, tags, isPatreonOnly,
    ${coverImageFragment},
  }
`
// One representative interview per category (most recent), for homepage category tiles
export const categoryTilesQuery = groq`
  *[_type == "interview" && defined(category)] | order(publishedAt desc) {
    category,
    ${coverImageFragment},
  }
`
export const galleryQuery = groq`
  *[_type == "galleryCategory"] | order(order asc) {
    _id,
    title,
    "slug": slug.current,
    order,
    images[] {
      _key,
      image { ${sanityImageFragment} },
      caption,
      dateTaken,
      featured,
    },
  }
`
export const testimonialsQuery = groq`
  *[_type == "testimonial"] | order(order asc) {
    _id, person, role, photo { ${sanityImageFragment} },
    quote, videoUrl, videoId, featured, order,
  }
`
export const milestonesQuery = groq`
  *[_type == "milestone"] | order(order asc) {
    _id, year, title, organisation, logo { ${sanityImageFragment} }, description, order,
  }
`

// ── Blog queries ──────────────────────────────────────────────────────────────
export const mostPopularBlogsQuery = groq`
  *[_type == "blog"] | order(coalesce(views, 0) desc) [0..9] {
    _id, title, slug, publishedAt, views, category, author,
    ${coverImageFragment},
  }
`
const blogBodyFragment = groq`body[] {
  ...,
  _type == "image" => {
    ...,
    asset->{ _id, url, metadata { dimensions, lqip } }, alt
  }
}`

export const blogsListQuery = groq`
  *[_type == "blog"] | order(publishedAt desc) {
    _id, title, slug, author, excerpt, publishedAt,
    category, tags, views, enableSocialShare,
    youtubeUrl, spotifyUrl, applePodcastUrl, interviewPageUrl, relatedBlog->{ title, slug },
    ${coverImageFragment},
  }
`

export const featuredBlogsQuery = groq`
  *[_type == "blog"] | order(publishedAt desc) [0..2] {
    _id, title, slug, author, excerpt, publishedAt,
    category, tags, enableSocialShare,
    youtubeUrl, spotifyUrl, applePodcastUrl, interviewPageUrl, relatedBlog->{ title, slug },
    ${coverImageFragment},
  }
`

export const blogBySlugQuery = groq`
  *[_type == "blog" && slug.current == $slug][0] {
    _id, title, slug, author, excerpt, publishedAt,
    category, tags, enableSocialShare,
    youtubeUrl, spotifyUrl, applePodcastUrl, interviewPageUrl, relatedBlog->{ _id, title, slug },
    seoTitle, seoDescription, seoKeywords,
    ${coverImageFragment},
    ${blogBodyFragment},
  }
`

export const relatedBlogsQuery = groq`
  *[_type == "blog" && slug.current != $slug && category == $category]
  | order(publishedAt desc) [0..2] {
    _id, title, slug, author, excerpt, publishedAt, category,
    ${coverImageFragment},
  }
`

// ── Types ─────────────────────────────────────────────────────────────────────
export type SanityImage = {
  asset: {
    _id: string                                         // required for urlFor() / CDN URL building
    url: string                                         // direct CDN URL — use this for <Image src>
    metadata: {
      dimensions: { width: number; height: number }
      lqip: string
    }
  }
  alt: string
}

export type HeroSlide = {
  _key:              string
  type:              'video' | 'image'
  desktopVideoUrl?:  string
  mobileVideoUrl?:   string
  caption?:          string
  image?:            SanityImage
  videoPoster?:      SanityImage
}

export type SiteSettings = {
  heroHeadline?:      string
  heroBio?:           string
  heroSlides?:        HeroSlide[]
  aboutBio?:          Record<string, unknown>[]
  aboutPhoto?:        SanityImage
  patreonUrl?:        string
  youtubeChannelUrl?: string
  spotifyUrl?:        string
  applePodcastUrl?:   string
  twitterHandle?:     string
  instagramHandle?:   string
  contactEmail?:      string
}

export type InterviewCard = {
  _id:            string
  title:          string
  slug:           { current: string }
  guest:          string
  guestTitle?:    string
  excerpt:        string
  youtubeId?:     string
  youtubeUrl?:    string
  spotifyEpisodeId?: string
  applePodcastUrl?: string
  duration?:      string
  publishedAt:    string
  category?:      string
  tags?:          string[]
  isPatreonOnly:  boolean
  patreonTier?:   string
  featured:        boolean
  views?:          number
  coverImage:      SanityImage
  guestPhoto?:     SanityImage
  openingQuote?:   string
}

export type PullQuote  = { _type: 'pullQuote';  _key: string; quote: string; attribution?: string }
export type StoryImage = { _type: 'storyImage'; _key: string; image: SanityImage; alt: string; caption?: string; layout: 'full' | 'inset-left' | 'inset-right' }
export type Divider    = { _type: 'divider';    _key: string; label?: string }
export type FactBox    = { _type: 'factBox';    _key: string; heading: string; body: string }
export type StoryBodyBlock = PullQuote | StoryImage | Divider | FactBox | Record<string, unknown>

export type InterviewFull = InterviewCard & {
  youtubeUrl?:          string
  openingQuote?:        string
  openingQuoteAttrib?:  string
  seoTitle?:            string
  seoDescription?:      string
  storyBody:            StoryBodyBlock[]
}

export type CategoryTile = { category: string; coverImage: SanityImage }

export type GalleryItem = {
  _key:       string
  image:      SanityImage
  caption?:   string
  dateTaken?: string
  featured?:  boolean
}
export type GalleryCategory = {
  _id:     string
  title:   string
  slug:    string
  order?:  number
  images?: GalleryItem[]
}

export type Testimonial = {
  _id:       string
  person:    string
  role:      string
  photo?:    SanityImage
  quote:     string
  videoUrl?: string
  videoId?:  string
  featured:  boolean
  order:     number
}

export type Milestone = {
  _id:           string
  year:          string
  title:         string
  organisation?: string
  logo?:         SanityImage
  description?:  string
  order:         number
}

export type BlogCard = {
  _id:              string
  title:            string
  slug:             { current: string }
  author?:          string
  excerpt:          string
  publishedAt:      string
  category?:        string
  tags?:            string[]
  enableSocialShare: boolean
  youtubeUrl?:      string
  spotifyUrl?:      string
  applePodcastUrl?: string
  interviewPageUrl?: string
  relatedBlog?:     { title: string; slug: { current: string } }
  views?:           number
  coverImage:       SanityImage
}

export type BlogBlock = Record<string, unknown> | {
  _type:  'image'
  asset:  SanityImage
  alt?:   string
}

export type BlogFull = BlogCard & {
  seoTitle?:       string
  seoDescription?: string
  seoKeywords?:    string[]
  body:            BlogBlock[]
}