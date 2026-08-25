import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { client } from '@/sanity/lib/client'
import { sanityFetch } from '@/sanity/lib/serverClient'
import { urlFor, estimateReadingTime } from '@/sanity/lib/image'
import {
  interviewBySlugQuery,
  relatedInterviewsQuery,
  type InterviewFull,
  type InterviewCard,
} from '@/sanity/lib/queries'
import StoryBody from '@/components/interview/StoryBody'
import YouTubeEmbed from '@/components/interview/YouTubeEmbed'
import BookReader from '@/components/interview/BookReader'
import ReadingProgressBar from '@/components/interview/ReadingProgressBar'
import InterviewCardComponent from '@/components/interview/InterviewCard'
import ShareButtons from '@/components/interview/ShareButtons'
import ViewTracker from '@/components/ui/ViewTracker'
import { BASE_KEYWORDS } from '@/lib/seo'

export const revalidate = 60

const SITE_URL = 'https://kafuideyinterviews.com'
const DEFAULT_OG = `${SITE_URL}/og-default.jpg`

// ─── generateStaticParams ────────────────────────────────────────────────────
export async function generateStaticParams() {
  const slugs: { slug: { current: string } }[] = await client.fetch(
    `*[_type == "interview"]{ slug }`,
  )
  return slugs.map((doc) => ({ slug: doc.slug.current }))
}

// ─── Metadata ────────────────────────────────────────────────────────────────
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const interview: InterviewFull | null = await client.fetch(interviewBySlugQuery, { slug })
  if (!interview) return {}

  const rawCoverUrl = interview.coverImage?.asset?.url
  const ogImage = rawCoverUrl
    ? `${rawCoverUrl}?w=1200&h=630&fit=crop&fm=jpg&q=60`
    : DEFAULT_OG

  const pageUrl = `${SITE_URL}/interviews/${slug}`

  // Build keywords: BASE_KEYWORDS + guest + guestTitle + category + tags
  const keywords: string[] = [
    ...BASE_KEYWORDS,
    interview.guest,
    ...(interview.guestTitle ? [interview.guestTitle] : []),
    ...(interview.category ? [interview.category, `${interview.category} interview Ghana`] : []),
    ...(interview.tags ?? []),
    `${interview.guest} interview`,
    `Kafui Dey ${interview.guest}`,
  ]

  return {
    title:       `${interview.seoTitle ?? interview.title}`,
    description: interview.seoDescription ?? interview.excerpt,
    keywords,
    openGraph: {
      title:         interview.title,
      description:   interview.excerpt,
      type:          'article',
      url:           pageUrl,
      siteName:      'Kafui Dey Interviews',
      publishedTime: interview.publishedAt,
      images: [{
        url:    ogImage,
        width:  1200,
        height: 630,
        alt:    interview.coverImage?.alt || interview.title,
      }],
    },
    twitter: {
      card:        'summary_large_image',
      title:       interview.title,
      description: interview.excerpt,
      images:      [ogImage],
    },
    alternates: {
      canonical: pageUrl,
    },
  }
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric',
  })
}

// ─── Page ────────────────────────────────────────────────────────────────────
export default async function InterviewStoryPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params

  const interview: InterviewFull | null = await client.fetch(interviewBySlugQuery, { slug })
  const related: InterviewCard[] = interview?.category
    ? await sanityFetch<InterviewCard[]>({ query: relatedInterviewsQuery, params: { slug, category: interview.category }, tags: ['interviews'] })
    : []

  if (!interview) notFound()

  const relatedInterviews = related

  const readingMinutes = estimateReadingTime(interview.storyBody)
  const heroUrl        = urlFor(interview.coverImage).width(1600).height(900).quality(85).url()
  const guestPhotoUrl  = interview.guestPhoto
    ? urlFor(interview.guestPhoto).width(160).height(160).quality(85).url()
    : null
  const pageUrl = `https://kafuideyinterviews.com/interviews/${slug}`

  return (
    <>
      {/* Reading progress bar */}
      <ReadingProgressBar />
      <ViewTracker slug={slug} type="interview" />

      <article className="min-h-screen bg-background">

        {/* ────────────────────────────────────────────────────
            HERO — Full-viewport cover image with title overlay
        ──────────────────────────────────────────────────── */}
        <header className="relative w-full overflow-hidden" style={{ minHeight: '85vh' }}>
          {/* Background image */}
          <Image
            src={heroUrl}
            alt={interview.coverImage.alt}
            fill
            className="object-cover"
            priority
            sizes="100vw"
            placeholder="blur"
            blurDataURL={interview.coverImage?.asset?.metadata?.lqip ?? ''}
          />

          {/* Gradient scrim — bottom-heavy so text always readable */}
          <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/60 to-transparent" />

          {/* Hero content */}
          <div className="absolute inset-0 flex flex-col justify-between pt-24 sm:pt-28">

            {/* Back link — top flex item, clears fixed navbar */}
            <div className="px-4 sm:px-6 lg:px-8">
              <div className="mx-auto max-w-4xl">
                <nav>
                  <Link
                    href="/interviews"
                    className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-gold/80 hover:text-gold transition-colors"
                  >
                    ← All Interviews
                  </Link>
                </nav>
              </div>
            </div>

            {/* Bottom content — bottom flex item, never overlaps back link */}
            <div className="mx-auto w-full max-w-4xl px-4 pb-16 sm:px-6 lg:px-8">
              {interview.category && (
                <div className="mb-4 flex flex-wrap gap-2">
                  <span className="rounded-sm border border-gold/40 px-2 py-0.5 font-sans text-[10px] font-semibold uppercase tracking-widest text-gold">
                    {interview.category}
                  </span>
                </div>
              )}

              {/* Title */}
              <h1 className="font-serif text-4xl italic font-normal leading-tight text-white md:text-5xl lg:text-6xl">
                {interview.title}
              </h1>

              {/* Guest byline */}
              <p className="mt-4 font-sans text-base font-semibold uppercase tracking-widest text-gold">
                {interview.guest}
                {interview.guestTitle && (
                  <span className="ml-2 font-normal normal-case tracking-normal text-white/70">
                    — {interview.guestTitle}
                  </span>
                )}
              </p>

              {/* Meta row */}
              <div className="mt-6 flex flex-wrap items-center gap-4 text-white/60">
                <time className="font-sans text-sm" dateTime={interview.publishedAt}>
                  {formatDate(interview.publishedAt)}
                </time>
                {readingMinutes > 0 && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-sans text-sm">{readingMinutes} min read</span>
                  </>
                )}
                {interview.duration && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-sans text-sm">{interview.duration} video</span>
                  </>
                )}
                {interview.isPatreonOnly && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="rounded-sm bg-gold px-2 py-0.5 font-sans text-[10px] font-bold uppercase tracking-widest text-navy">
                      Members Only
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* ────────────────────────────────────────────────────
            STORY BODY
        ──────────────────────────────────────────────────── */}
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">

          {/* Opening pull quote — big editorial statement */}
          {interview.openingQuote && (
            <section className="py-14 border-b border-border">
              <blockquote>
                <p className="font-serif text-2xl italic leading-snug text-navy dark:text-cream md:text-3xl lg:text-4xl">
                  &ldquo;{interview.openingQuote}&rdquo;
                </p>
                {interview.openingQuoteAttrib && (
                  <cite className="mt-5 block font-sans text-sm uppercase tracking-[0.2em] text-gold not-italic">
                    {interview.openingQuoteAttrib}
                  </cite>
                )}
              </blockquote>
            </section>
          )}

          {/* Book reader */}
          <BookReader interview={interview} />

          {/* YouTube embed */}
          {interview.youtubeId && (
            <section className="py-10">
              <p className="mb-4 font-sans text-xs font-semibold uppercase tracking-widest text-muted">
                Watch the Interview
              </p>
              <YouTubeEmbed videoId={interview.youtubeId} title={interview.title} />
              {interview.youtubeUrl && (
                <p className="mt-3 text-right">
                  <a
                    href={interview.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-sans text-xs text-muted hover:text-gold transition-colors"
                  >
                    Open on YouTube ↗
                  </a>
                </p>
              )}
            </section>
          )}

          {/* Listen links */}
          {(interview.applePodcastUrl || interview.spotifyEpisodeId) && (
            <section className="py-4">
              <p className="mb-4 font-sans text-xs font-semibold uppercase tracking-widest text-muted">
                Listen to the Interview
              </p>
              <div className="flex flex-wrap gap-3">
                {interview.applePodcastUrl && (
                  <a
                    href={interview.applePodcastUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-sm bg-[#872EC4] px-4 py-2 font-sans text-sm font-semibold text-white transition-colors hover:bg-[#6d24a0]"
                  >
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm0 3.6a2.4 2.4 0 110 4.8 2.4 2.4 0 010-4.8zM8.1 18.15c.54 1.62 2.16 2.85 3.9 2.85s3.36-1.23 3.9-2.85c.18-.54-.18-1.05-.72-1.05H8.82c-.54 0-.9.51-.72 1.05zm8.04-4.8c-.36.54-1.08.72-1.62.36-1.8-1.08-3.96-1.62-6.12-1.26-.72.09-1.26-.45-1.35-1.08-.09-.63.45-1.26 1.08-1.35 2.88-.45 5.76.27 8.1 1.71.54.36.72 1.08.36 1.62h-.45z" />
                    </svg>
                    Listen on Apple Podcasts
                  </a>
                )}
                {interview.spotifyEpisodeId && (
                  <a
                    href={`https://open.spotify.com/episode/${interview.spotifyEpisodeId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-sm bg-green-600 px-4 py-2 font-sans text-sm font-semibold text-white transition-colors hover:bg-green-700"
                  >
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.491 17.412c-.237.386-.738.508-1.124.271-3.077-1.884-6.925-2.305-11.44-1.26-.424.089-.848-.133-.942-.561-.089-.424.133-.848.561-.942 4.882-1.133 8.941.722 12.184 2.577.386.236.507.737.27 1.123l-.509.792zm1.468-3.267c-.301.49-.937.644-1.428.341-3.519-2.165-8.875-2.789-13.031-1.529-.547.164-1.125-.129-1.293-.676-.163-.547.129-1.125.676-1.293 4.789-1.44 10.584.752 14.514 2.847.491.303.644.937.341 1.428l-.779 1.282zm.126-3.403c-4.221-2.508-11.195-2.738-15.226-1.514-.655.198-1.345-.156-1.542-.81-.196-.655.156-1.345.81-1.542 4.632-1.398 12.075-1.133 16.818 1.75.59.35.777 1.126.426 1.716l-.486.8c-.35.59-1.126.777-1.716.426l.486-.8-.284-.426z" />
                    </svg>
                    Listen on Spotify
                  </a>
                )}
              </div>
            </section>
          )}

          {/* Story body divider */}
          <div className="flex items-center gap-5 pb-2 pt-4">
            <div className="h-px flex-1 bg-border" />
            <span className="font-serif text-gold text-xl">✦</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          {/* The Story / Transcript */}
          {interview.storyBody?.length > 0 ? (
            <section className="py-10">
              <StoryBody blocks={interview.storyBody} />
            </section>
          ) : (
            <section className="py-16 text-center">
              <p className="font-sans text-muted italic">Full transcript coming soon.</p>
            </section>
          )}

          {/* ── Category + Tags footer ──────────────────── */}
          {(interview.category || (interview.tags && interview.tags.length > 0)) && (
            <footer className="mt-4 mb-16 flex flex-wrap items-center gap-2 border-t border-border pt-8">
              <span className="font-sans text-xs text-muted uppercase tracking-widest mr-2">Topics:</span>
              {interview.category && (
                <a
                  href={`/interviews?category=${interview.category}`}
                  className="rounded-sm border border-gold/40 px-3 py-1 font-sans text-xs font-semibold text-gold hover:bg-gold/10 transition-colors"
                >
                  {interview.category}
                </a>
              )}
              {interview.tags?.map((tag) => (
                <span
                  key={tag}
                  className="rounded-sm border border-border px-3 py-1 font-sans text-xs text-muted"
                >
                  {tag}
                </span>
              ))}
            </footer>
          )}

          {/* Share */}
          <div className="mb-16 mt-2 border-t border-border pt-8">
            <ShareButtons title={interview.title} url={pageUrl} />
          </div>
        </div>

        {/* ────────────────────────────────────────────────────
            GUEST BIO CARD
        ──────────────────────────────────────────────────── */}
        <section className="border-t border-border bg-surface">
          <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
            <p className="mb-6 font-sans text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              About the Guest
            </p>
            <div className="flex items-start gap-5">
              {guestPhotoUrl ? (
                <Image
                  src={guestPhotoUrl}
                  alt={interview.guestPhoto?.alt ?? interview.guest}
                  width={72}
                  height={72}
                  className="h-18 w-18 flex-shrink-0 rounded-full object-cover ring-2 ring-gold/30"
                />
              ) : (
                <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-full bg-gold/10 ring-2 ring-gold/20">
                  <span className="font-serif text-2xl italic text-gold">
                    {interview.guest.charAt(0)}
                  </span>
                </div>
              )}
              <div>
                <p className="font-sans text-base font-semibold text-foreground">{interview.guest}</p>
                {interview.guestTitle && (
                  <p className="mt-1 font-sans text-sm text-muted">{interview.guestTitle}</p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ────────────────────────────────────────────────────
            SHARE + PATREON CTA
        ──────────────────────────────────────────────────── */}
        <section className="border-t border-border bg-navy text-white">
          <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 text-center">
            <p className="font-serif text-3xl italic font-normal">Enjoy this conversation?</p>
            <p className="mt-3 font-sans text-sm text-white/60 leading-relaxed max-w-md mx-auto">
              Support Kafui Dey's work and unlock exclusive long-form interviews, early transcripts,
              and behind-the-scenes content.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
              <a
                href="https://www.patreon.com/kafuidey"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-sm bg-gold px-8 py-3 font-sans text-sm font-semibold text-navy transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#a8893e] hover:text-white hover:shadow-[0_8px_24px_rgba(0,0,0,0.18)]"
              >
                Become a Member on Patreon
              </a>
              <a
                href="/interviews"
                className="font-sans text-sm text-white/60 hover:text-white transition-colors"
              >
                Explore more interviews →
              </a>
            </div>
            <div className="mt-10 flex justify-center">
              <ShareButtons title={interview.title} url={pageUrl} />
            </div>
          </div>
        </section>

        {/* ────────────────────────────────────────────────────
            RELATED INTERVIEWS
        ──────────────────────────────────────────────────── */}
        {relatedInterviews.length > 0 && (
          <section className="border-t border-border">
            <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
              <div className="mb-10 flex items-center gap-4">
                <p className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-gold shrink-0">
                  You Might Also Like
                </p>
                <div className="h-px flex-1 bg-border" />
              </div>
              <div className="grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                {relatedInterviews.map((rel) => (
                  <InterviewCardComponent key={rel._id} interview={rel} />
                ))}
              </div>
            </div>
          </section>
        )}

      </article>
    </>
  )
}
