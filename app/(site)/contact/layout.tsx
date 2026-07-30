import type { Metadata } from 'next'
import { PAGE_SEO, SITE_NAME, OG_IMAGE } from '@/lib/seo'

const seo = PAGE_SEO.contact

export const metadata: Metadata = {
  title: seo.title,
  description: seo.description,
  keywords: seo.keywords,
  alternates: { canonical: seo.canonical },
  openGraph: {
    title:       `${seo.title} — Kafui Dey`,
    description: seo.description,
    url:         seo.canonical,
    siteName:    SITE_NAME,
    images:      [{ url: OG_IMAGE, width: 1200, height: 630 }],
    type:        'website',
  },
  twitter: {
    card:        'summary_large_image',
    title:       `${seo.title} — Kafui Dey`,
    description: seo.description,
    images:      [OG_IMAGE],
  },
}

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
