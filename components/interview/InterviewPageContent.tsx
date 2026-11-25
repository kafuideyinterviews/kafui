'use client'

import { useState } from 'react'
import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import type { InterviewCard } from '@/sanity/lib/queries'
import type { PopularItem } from '@/components/ui/PopularSidebar'
import InterviewCardComponent from '@/components/interview/InterviewCard'
import PopularSidebar from '@/components/ui/PopularSidebar'
import ShowMoreGrid from '@/components/ui/ShowMoreGrid'
import MonthFilter from '@/components/ui/MonthFilter'
import SearchBar from '@/components/ui/SearchBar'

interface Props {
  interviews: InterviewCard[]
  featured: InterviewCard | null
  popular: PopularItem[]
  categories: string[]
  availableMonths: string[]
}

export default function InterviewPageContent({
  interviews,
  featured,
  popular,
  categories,
  availableMonths,
}: Props) {
  const searchParams = useSearchParams()
  const activeCategory = searchParams.get('category') ?? 'All'
  const activeMonth = searchParams.get('month') ?? ''
  const [search, setSearch] = useState('')
  const q = search.trim().toLowerCase()

  const filtered = interviews.filter((i) => {
    if (activeCategory !== 'All' && i.category !== activeCategory) return false
    if (activeMonth && !i.publishedAt.startsWith(activeMonth)) return false
    if (!q) return true
    return (
      i.title.toLowerCase().includes(q) ||
      (i.guest ?? '').toLowerCase().includes(q) ||
      (i.guestTitle ?? '').toLowerCase().includes(q) ||
      (i.category ?? '').toLowerCase().includes(q)
    )
  })

  const showFeatured =
    !q && activeCategory === 'All' && !activeMonth && featured !== null

  const grid = showFeatured
    ? filtered.filter((i) => i._id !== featured!._id)
    : filtered

  return (
    <>
      {/* ── Sticky filter bar ────────────────────────────── */}
      <nav className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
            {/* Category tabs */}
            <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
              {categories.map((cat) => {
                const href =
                  cat === 'All'
                    ? activeMonth ? `/interviews?month=${activeMonth}` : '/interviews'
                    : activeMonth
                    ? `/interviews?category=${cat}&month=${activeMonth}`
                    : `/interviews?category=${cat}`
                return (
                  <Link
                    key={cat}
                    href={href}
                    scroll={false}
                    className={[
                      'shrink-0 rounded-sm px-4 py-1.5 font-sans text-xs font-semibold uppercase tracking-widest transition-colors',
                      activeCategory === cat
                        ? 'bg-gold text-navy'
                        : 'text-muted hover:text-foreground',
                    ].join(' ')}
                  >
                    {cat}
                  </Link>
                )
              })}
            </div>
            {/* Search + Month filter */}
            <div className="ml-auto flex shrink-0 items-center gap-3">
              <SearchBar value={search} onChange={setSearch} placeholder="Search interviews…" />
              <Suspense>
                <MonthFilter months={availableMonths} activeMonth={activeMonth} />
              </Suspense>
            </div>
          </div>
        </div>
      </nav>

      {/* ── Main content + sidebar ────────────────────────── */}
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">

        {/* Featured hero */}
        {showFeatured && (
          <section className="mb-10">
            <p className="mb-4 font-sans text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              Featured Interview
            </p>
            <InterviewCardComponent interview={featured!} priority featured />
          </section>
        )}

        {/* Search results / category label */}
        {q ? (
          <div className="mb-8 border-l-4 border-gold pl-4">
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              Search Results
            </p>
            <h2 className="font-serif text-2xl italic text-navy dark:text-cream">
              &ldquo;{search.trim()}&rdquo;
            </h2>
            <p className="mt-0.5 font-sans text-xs text-muted">
              {filtered.length} interview{filtered.length !== 1 ? 's' : ''}
            </p>
          </div>
        ) : (activeCategory !== 'All' || activeMonth) ? (
          <div className="mb-8 border-l-4 border-gold pl-4">
            {activeCategory !== 'All' && (
              <>
                <p className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-gold">
                  Category
                </p>
                <h2 className="font-serif text-2xl italic text-navy dark:text-cream">
                  {activeCategory}
                </h2>
              </>
            )}
            {activeMonth && (
              <p className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-gold mt-1">
                {new Date(activeMonth + '-01').toLocaleDateString('en-US', {
                  month: 'long',
                  year: 'numeric',
                })}
              </p>
            )}
            <p className="mt-0.5 font-sans text-xs text-muted">
              {filtered.length} interview{filtered.length !== 1 ? 's' : ''}
            </p>
          </div>
        ) : null}

        <div className="flex flex-col gap-10 lg:flex-row lg:items-start">

          {/* Interview grid */}
          <section className="min-w-0 flex-1">
            {grid.length > 0 ? (
              <ShowMoreGrid initialCount={3} label="View More Interviews">
                {(() => {
                  const rows: InterviewCard[][] = []
                  for (let i = 0; i < grid.length; i += 3)
                    rows.push(grid.slice(i, i + 3))
                  return rows.map((row, rowIdx) => (
                    <div
                      key={rowIdx}
                      className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 pb-8 border-b border-border last:border-0"
                    >
                      {row.map((interview, i) => (
                        <InterviewCardComponent
                          key={interview._id}
                          interview={interview}
                          priority={rowIdx === 0 && i < 3}
                        />
                      ))}
                    </div>
                  ))
                })()}
              </ShowMoreGrid>
            ) : (
              <p className="py-24 text-center font-sans text-muted">
                {q
                  ? `No interviews found for "${search.trim()}".`
                  : 'No interviews found in this category yet.'}
              </p>
            )}
          </section>

          {/* Sidebar */}
          {popular.length > 0 && (
            <aside className="w-full lg:w-72 xl:w-80 shrink-0">
              <PopularSidebar items={popular} basePath="interviews" heading="Latest" />
            </aside>
          )}
        </div>
      </div>
    </>
  )
}
