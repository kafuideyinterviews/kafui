import type { Metadata } from 'next'
import { sanityFetch } from '@/sanity/lib/serverClient'
import { interviewsListQuery, mostPopularInterviewsQuery } from '@/sanity/lib/queries'
import type { InterviewCard } from '@/sanity/lib/queries'
import type { PopularItem } from '@/components/ui/PopularSidebar'
import InterviewPageContent from '@/components/interview/InterviewPageContent'
import { PAGE_SEO, SITE_NAME, OG_IMAGE } from '@/lib/seo'
const seo = PAGE_SEO.interviews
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
  'General', 'Politics', 'Entertainment', 'Business', 'Culture',
  'Sports', 'Media', 'Music', 'Film', 'Philanthropy', 'Health',
]
export default async function InterviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; month?: string }>
}) {
  const { category, month } = await searchParams
  const activeCategory = category ?? 'All'
  const activeMonth = month ?? ''
  let interviews: InterviewCard[] = []
  let popular: PopularItem[] = []
  try {
    ;[interviews, popular] = await Promise.all([
      sanityFetch<InterviewCard[]>({ query: interviewsListQuery, tags: ['interviews'] }),
      sanityFetch<PopularItem[]>({ query: mostPopularInterviewsQuery, tags: ['interviews'] }),
    ])
  } catch (error) {
    console.error('Interviews page: Sanity fetch failed:', error)
  }
  const featured = interviews.find((i) => i.featured) ?? interviews[0] ?? null
  const usedCategories = CATEGORY_ORDER.filter((cat) =>
    interviews.some((i) => i.category === cat),
  )
  const categories = ['All', ...usedCategories]
  const availableMonths = Array.from(
    new Set(interviews.map((i) => i.publishedAt.slice(0, 7))),
  ).sort((a, b) => b.localeCompare(a))
  // Server-side: filter by category + month only; search is handled client-side
  const filtered = interviews
    .filter((i) => activeCategory === 'All' || i.category === activeCategory)
    .filter((i) => !activeMonth || i.publishedAt.startsWith(activeMonth))
  return (
    <main className="min-h-screen bg-background">
      {/* Page Header */}
      <header className="border-b border-border pb-10 pt-36 text-center">
        <p className="mb-2 font-sans text-xs font-semibold uppercase tracking-[0.25em] text-gold">
          The Interview Archive
        </p>
        <h1 className="font-serif text-5xl md:text-6xl italic font-normal text-navy dark:text-cream">
          Conversations
        </h1>
        <p className="mx-auto mt-3 max-w-md font-sans text-sm text-muted leading-relaxed">
          In-depth dialogues with Ghana&apos;s most compelling voices — told as stories.
        </p>
      </header>
      <InterviewPageContent
        interviews={filtered}
        featured={featured}
        popular={popular}
        categories={categories}
        activeCategory={activeCategory}
        activeMonth={activeMonth}
        availableMonths={availableMonths}
      />
    </main>
  )
}
