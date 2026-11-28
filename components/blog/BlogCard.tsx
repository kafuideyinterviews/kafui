import Link from 'next/link'
import CmsImage from '@/components/ui/CmsImage'
import type { BlogCard as BlogCardType } from '@/sanity/lib/queries'

export default function BlogCard({
  blog,
  priority = false,
}: {
  blog: BlogCardType
  priority?: boolean
}) {
  const pubDate = new Date(blog.publishedAt).toLocaleDateString('en-US', {
    year:  'numeric',
    month: 'short',
    day:   'numeric',
  })

  const imgSrc  = blog.coverImage?.asset?.url
    ? `${blog.coverImage.asset.url}?w=640&h=360&fit=crop&auto=format`
    : null
  const imgLqip = blog.coverImage?.asset?.metadata?.lqip ?? ''

  return (
    <article className="group flex flex-col h-full">

      {/* ── Cover image ──────────────────────────────────────── */}
      <Link href={`/blog/${blog.slug.current}`} className="relative mb-3 block overflow-hidden">
        <div className="aspect-video overflow-hidden bg-muted">
          {imgSrc ? (
            <CmsImage
              src={imgSrc}
              alt={blog.coverImage?.alt || blog.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              placeholder={imgLqip ? 'blur' : 'empty'}
              blurDataURL={imgLqip || undefined}
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              priority={priority}
            />
          ) : null}
        </div>
        {/* Category pill overlay */}
        {blog.category && (
          <span className="absolute left-0 top-0 bg-gold px-2 py-0.5 font-sans text-[10px] font-bold uppercase tracking-widest text-navy">
            {blog.category}
          </span>
        )}
      </Link>

      {/* ── Title ────────────────────────────────────────────── */}
      <Link href={`/blog/${blog.slug.current}`}>
        <h3 className="mb-1.5 font-sans text-sm font-bold leading-snug text-foreground line-clamp-2 transition-colors group-hover:text-gold">
          {blog.title}
        </h3>
      </Link>

      {/* ── Meta row ─────────────────────────────────────────── */}
      <div className="mt-auto flex items-center gap-2 pt-1 font-sans text-[11px] text-muted">
        {blog.author && <span>{blog.author}</span>}
        {blog.author && <span className="text-border">·</span>}
        <time dateTime={blog.publishedAt}>{pubDate}</time>

      </div>

    </article>
  )
}