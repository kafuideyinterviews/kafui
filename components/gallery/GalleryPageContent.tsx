'use client'

import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import GalleryGrid from '@/components/gallery/GalleryGrid'
import type { GalleryItem } from '@/sanity/lib/queries'

export type GalleryGridItem = GalleryItem & {
  thumbUrl: string
  fullUrl:  string
  lqip:     string
  width:    number
  height:   number
}

export type GalleryCategoryWithUrls = {
  _id:     string
  title:   string
  slug:    string
  images:  GalleryGridItem[]
}

export default function GalleryPageContent({
  categories,
}: {
  categories: GalleryCategoryWithUrls[]
}) {
  const searchParams = useSearchParams()
  const categorySlug = searchParams.get('category')

  const sourceItems = categorySlug
    ? (categories.find((c) => c.slug === categorySlug)?.images ?? [])
    : categories.flatMap((c) => c.images)

  return (
    <>
      <nav
        className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm"
        aria-label="Gallery categories"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex items-center gap-1 overflow-x-auto py-3 scrollbar-none">
            <Link
              href="/gallery"
              scroll={false}
              className={[
                'shrink-0 rounded-sm px-4 py-1.5 font-sans text-xs font-semibold uppercase tracking-widest transition-colors',
                !categorySlug ? 'bg-gold text-navy' : 'text-muted hover:text-foreground',
              ].join(' ')}
            >
              All
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat._id}
                href={`/gallery?category=${cat.slug}`}
                scroll={false}
                className={[
                  'shrink-0 rounded-sm px-4 py-1.5 font-sans text-xs font-semibold uppercase tracking-widest transition-colors',
                  categorySlug === cat.slug ? 'bg-gold text-navy' : 'text-muted hover:text-foreground',
                ].join(' ')}
              >
                {cat.title}
              </Link>
            ))}
          </div>
        </div>
      </nav>

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {sourceItems.length > 0 ? (
          <GalleryGrid images={sourceItems} />
        ) : (
          <p className="py-24 text-center font-sans text-muted">
            No images in this category yet.
          </p>
        )}
      </div>
    </>
  )
}
