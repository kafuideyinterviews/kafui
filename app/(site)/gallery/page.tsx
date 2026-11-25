import type { Metadata } from 'next'
import { Suspense } from 'react'
import { sanityFetch } from '@/sanity/lib/serverClient'
import { urlFor } from '@/sanity/lib/image'
import { galleryQuery, type GalleryCategory } from '@/sanity/lib/queries'
import { cacheTag } from '@/lib/cache'
import GalleryPageContent, {
  type GalleryCategoryWithUrls,
} from '@/components/gallery/GalleryPageContent'

import { PAGE_SEO, SITE_NAME, OG_IMAGE } from '@/lib/seo'

const seo = PAGE_SEO.gallery

export const metadata: Metadata = {
  title: seo.title,
  description: seo.description,
  keywords: seo.keywords,
  alternates: { canonical: seo.canonical },
  openGraph: {
    title:    seo.title,
    description: seo.description,
    url:      seo.canonical,
    siteName: SITE_NAME,
    images:   [{ url: OG_IMAGE, width: 1200, height: 630 }],
    type:     'website',
  },
  twitter: {
    card:        'summary_large_image',
    title:       seo.title,
    description: seo.description,
    images:      [OG_IMAGE],
  },
}

// 24h safety net — Sanity webhook revalidates on publish
export const revalidate = 86400

export default async function GalleryPage() {
  let categories: GalleryCategory[] = []
  try {
    categories = await sanityFetch<GalleryCategory[]>({
      query: galleryQuery,
      tags: [cacheTag.gallery],
    })
  } catch (error) {
    console.error('Gallery page: Sanity fetch failed:', error)
  }

  const categoriesWithUrls: GalleryCategoryWithUrls[] = categories.map((cat) => ({
    _id:    cat._id,
    title:  cat.title,
    slug:   cat.slug,
    images: (cat.images ?? []).map((item) => ({
      ...item,
      thumbUrl: urlFor(item.image).width(600).height(600).quality(75).fit('crop').url(),
      fullUrl:  urlFor(item.image).width(1600).quality(85).url(),
      lqip:     item.image?.asset?.metadata?.lqip ?? '',
      width:    item.image?.asset?.metadata?.dimensions?.width ?? 800,
      height:   item.image?.asset?.metadata?.dimensions?.height ?? 800,
    })),
  }))

  return (
    <main className="min-h-screen bg-background">
      <header className="border-b border-border pt-24 pb-12 text-center">
        <p className="mb-3 font-sans text-xs font-semibold uppercase tracking-[0.25em] text-gold">
          Visual Archive
        </p>
        <h1 className="font-serif text-5xl italic font-normal text-navy dark:text-cream md:text-6xl">
          Gallery
        </h1>
        <p className="mx-auto mt-4 max-w-md font-sans text-base leading-relaxed text-muted">
          Two decades of broadcasting, interviews, and moments — in frames.
        </p>
      </header>

      <Suspense>
        <GalleryPageContent categories={categoriesWithUrls} />
      </Suspense>
    </main>
  )
}
