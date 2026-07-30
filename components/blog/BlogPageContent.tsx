'use client'

import { useState } from 'react'
import { Suspense } from 'react'
import type { BlogCard as BlogCardType } from '@/sanity/lib/queries'
import type { PopularItem } from '@/components/ui/PopularSidebar'
import BlogCard from '@/components/blog/BlogCard'
import PopularSidebar from '@/components/ui/PopularSidebar'
import ShowMoreGrid from '@/components/ui/ShowMoreGrid'
import MonthFilter from '@/components/ui/MonthFilter'
import SearchBar from '@/components/ui/SearchBar'

interface Props {
  /** All blogs, already filtered server-side by category + month */
  blogs: BlogCardType[]
  popular: PopularItem[]
  categories: string[]
  activeCategory: string
  activeMonth: string
  availableMonths: string[]
}

export default function BlogPageContent({
  blogs,
  popular,
  categories,
  activeCategory,
  activeMonth,
  availableMonths,
}: Props) {
  const [search, setSearch] = useState('')
  const q = search.trim().toLowerCase()

  const filtered = q
    ? blogs.filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          (b.author ?? '').toLowerCase().includes(q) ||
          (b.category ?? '').toLowerCase().includes(q),
      )
    : blogs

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
                    ? activeMonth ? `/blog?month=${activeMonth}` : '/blog'
                    : activeMonth
                    ? `/blog?category=${cat}&month=${activeMonth}`
                    : `/blog?category=${cat}`
                return (
                  <a
                    key={cat}
                    href={href}
                    className={[
                      'shrink-0 rounded-sm px-4 py-1.5 font-sans text-xs font-semibold uppercase tracking-widest transition-colors',
                      activeCategory === cat
                        ? 'bg-gold text-navy'
                        : 'text-muted hover:text-foreground',
                    ].join(' ')}
                  >
                    {cat}
                  </a>
                )
              })}
            </div>
            {/* Search + Month filter */}
            <div className="ml-auto flex shrink-0 items-center gap-3">
              <SearchBar value={search} onChange={setSearch} placeholder="Search stories…" />
              <Suspense>
                <MonthFilter months={availableMonths} activeMonth={activeMonth} />
              </Suspense>
            </div>
          </div>
        </div>
      </nav>

      {/* ── Main content + sidebar ────────────────────────── */}
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">

        {/* Search results label */}
        {q ? (
          <div className="mb-8 border-l-4 border-gold pl-4">
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              Search Results
            </p>
            <h2 className="font-serif text-2xl italic text-navy dark:text-cream">
              &ldquo;{search.trim()}&rdquo;
            </h2>
            <p className="mt-0.5 font-sans text-xs text-muted">
              {filtered.length} stor{filtered.length !== 1 ? 'ies' : 'y'}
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
              {filtered.length} stor{filtered.length !== 1 ? 'ies' : 'y'}
            </p>
          </div>
        ) : null}

        <div className="flex flex-col gap-10 lg:flex-row lg:items-start">

          {/* Blog grid */}
          <section className="min-w-0 flex-1">
            {filtered.length > 0 ? (
              <ShowMoreGrid initialCount={3} label="View More Stories">
                {(() => {
                  const rows: BlogCardType[][] = []
                  for (let i = 0; i < filtered.length; i += 3)
                    rows.push(filtered.slice(i, i + 3))
                  return rows.map((row, rowIdx) => (
                    <div
                      key={rowIdx}
                      className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 pb-8 border-b border-border last:border-0"
                    >
                      {row.map((blog, i) => (
                        <BlogCard
                          key={blog._id}
                          blog={blog}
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
                  ? `No stories found for "${search.trim()}".`
                  : 'No blog stories found in this category yet.'}
              </p>
            )}
          </section>

          {/* Sidebar */}
          {popular.length > 0 && (
            <aside className="w-full lg:w-72 xl:w-80 shrink-0">
              <PopularSidebar items={popular} basePath="blog" />
            </aside>
          )}
        </div>
      </div>
    </>
  )
}
