import type { Metadata } from 'next'
import { sanityFetch } from '@/sanity/lib/serverClient'
import { blogsListQuery, mostPopularBlogsQuery } from '@/sanity/lib/queries'
import type { BlogCard as BlogCardType } from '@/sanity/lib/queries'
import type { PopularItem } from '@/components/ui/PopularSidebar'
import BlogPageContent from '@/components/blog/BlogPageContent'
import { PAGE_SEO, SITE_NAME, OG_IMAGE } from '@/lib/seo'
const seo = PAGE_SEO.blog
export const metadata: Metadata = {
  title: seo.title,
  description: seo.description,
  keywords: seo.keywords,
  alternates: { canonical: seo.canonical },
  openGraph: {
    title: seo.title,
    description: seo.description,
    url: seo.canonical,
    siteName: SITE_NAME,
    images: [{ url: OG_IMAGE, width: 1200, height: 630 }],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: seo.title,
    description: seo.description,
    images: [OG_IMAGE],
  },
}
export const revalidate = 60
const CATEGORY_ORDER = [
  'General', 'Politics', 'Education', 'Entertainment', 'Business', 'Culture',
  'Sports', 'Media', 'Music', 'Film', 'Philanthropy', 'Health',
]
export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; month?: string }>
}) {
  const { category, month } = await searchParams
  const activeCategory = category ?? 'All'
  const activeMonth = month ?? ''
  let blogs: BlogCardType[] = []
  let popular: PopularItem[] = []
  try {
    ;[blogs, popular] = await Promise.all([
      sanityFetch<BlogCardType[]>({ query: blogsListQuery, tags: ['blog'] }),
      sanityFetch<PopularItem[]>({ query: mostPopularBlogsQuery, tags: ['blog'] }),
    ])
  } catch (error) {
    console.error('Blog page: Sanity fetch failed:', error)
  }
  const usedCategories = CATEGORY_ORDER.filter((cat) =>
    blogs.some((b) => b.category === cat),
  )
  const categories = ['All', ...usedCategories]
  const availableMonths = Array.from(
    new Set(blogs.map((b) => b.publishedAt.slice(0, 7))),
  ).sort((a, b) => b.localeCompare(a))
  // Server-side: filter by category + month only; search is handled client-side
  const filtered = blogs
    .filter((b) => activeCategory === 'All' || b.category === activeCategory)
    .filter((b) => !activeMonth || b.publishedAt.startsWith(activeMonth))
  return (
    <main className="min-h-screen bg-background">
      {/* Page Header */}
      <header className="border-b border-border pb-10 pt-36 text-center">
        <p className="mb-2 font-sans text-xs font-semibold uppercase tracking-[0.25em] text-gold">
          Stories &amp; Insights
        </p>
        <h1 className="font-serif text-5xl md:text-6xl italic font-normal text-navy dark:text-cream">
          Blog
        </h1>
        <p className="mx-auto mt-3 max-w-md font-sans text-sm text-muted leading-relaxed">
          Deep dives into the conversations and stories behind our interviews.
        </p>
      </header>
      <BlogPageContent
        blogs={filtered}
        popular={popular}
        categories={categories}
        activeCategory={activeCategory}
        activeMonth={activeMonth}
        availableMonths={availableMonths}
      />
    </main>
  )
}
