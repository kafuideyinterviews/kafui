import type { MetadataRoute } from 'next'
import { createClient } from 'next-sanity'

export const revalidate = 86400

const BASE_URL = 'https://kafuideyinterviews.com'

const STATIC_ROUTES: { url: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'] }[] = [
  { url: '/',             priority: 1.0, changeFrequency: 'daily' },
  { url: '/interviews',   priority: 0.9, changeFrequency: 'daily' },
  { url: '/blog',         priority: 0.8, changeFrequency: 'daily' },
  { url: '/about',        priority: 0.8, changeFrequency: 'monthly' },
  { url: '/gallery',      priority: 0.7, changeFrequency: 'weekly' },
  { url: '/testimonials', priority: 0.6, changeFrequency: 'monthly' },
  { url: '/members',      priority: 0.6, changeFrequency: 'monthly' },
  { url: '/contact',      priority: 0.5, changeFrequency: 'yearly' },
]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const sanity = createClient({
    projectId:  process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
    dataset:    process.env.NEXT_PUBLIC_SANITY_DATASET ?? 'production',
    apiVersion: '2024-01-01',
    useCdn:     true,
  })

  const [interviews, blogPosts] = await Promise.all([
    sanity.fetch<{ slug: { current: string }; publishedAt: string }[]>(
      `*[_type == "interview" && defined(slug.current)] | order(publishedAt desc) { slug, publishedAt }`,
    ),
    sanity.fetch<{ slug: { current: string }; publishedAt: string }[]>(
      `*[_type == "blog" && defined(slug.current)] | order(publishedAt desc) { slug, publishedAt }`,
    ),
  ])

  const latestContent = interviews[0]?.publishedAt ?? blogPosts[0]?.publishedAt ?? '2024-01-01'

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map(({ url, priority, changeFrequency }) => ({
    url:             `${BASE_URL}${url}`,
    lastModified:    latestContent,
    changeFrequency,
    priority,
  }))

  const interviewEntries: MetadataRoute.Sitemap = interviews.map((i) => ({
    url:             `${BASE_URL}/interviews/${i.slug.current}`,
    lastModified:    i.publishedAt,
    changeFrequency: 'weekly' as const,
    priority:        0.8,
  }))

  const blogEntries: MetadataRoute.Sitemap = blogPosts.map((p) => ({
    url:             `${BASE_URL}/blog/${p.slug.current}`,
    lastModified:    p.publishedAt,
    changeFrequency: 'weekly' as const,
    priority:        0.7,
  }))

  return [...staticEntries, ...interviewEntries, ...blogEntries]
}
