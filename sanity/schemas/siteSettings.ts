import { defineField, defineType } from 'sanity'
import { CogIcon } from '@sanity/icons'

export const siteSettingsSchema = defineType({
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  icon: CogIcon,
  fields: [
    defineField({ name: 'heroHeadline', title: 'Hero Headline', type: 'string', initialValue: 'Conversations That Matter' }),
    defineField({ name: 'heroBio', title: 'Hero Bio Line', type: 'string' }),

    // ── Hero Slides ────────────────────────────────────────────────────────
    defineField({
      name: 'heroSlides',
      title: 'Hero Slides',
      type: 'array',
      description: 'Add up to 6 slides — mix of videos and photos. They cycle automatically with arrow navigation. Recommended: 3 videos + 3 photos.',
      of: [
        {
          name: 'heroSlide',
          title: 'Slide',
          type: 'object',
          fields: [
            defineField({
              name: 'type',
              title: 'Media Type',
              type: 'string',
              options: {
                list: [
                  { title: 'Video (.mp4)', value: 'video' },
                  { title: 'Photo',        value: 'image' },
                ],
                layout: 'radio',
              },
              initialValue: 'image',
              validation: (r) => r.required(),
            }),
            defineField({
              name: 'image',
              title: 'Photo',
              type: 'image',
              options: { hotspot: true },
              hidden: ({ parent }) => parent?.type !== 'image',
              fields: [
                defineField({ name: 'alt', type: 'string', title: 'Alt Text' }),
              ],
            }),
            defineField({
              name: 'desktopVideoUrl',
              title: 'Desktop Video URL (16:9 landscape)',
              type: 'url',
              description: 'Landscape .mp4 for screens 769px and wider. Upload to Cloudinary and paste the direct URL here.',
              hidden: ({ parent }) => parent?.type !== 'video',
            }),
            defineField({
              name: 'mobileVideoUrl',
              title: 'Mobile Video URL (9:16 portrait)',
              type: 'url',
              description: 'Portrait .mp4 for screens 768px and below. Use Cloudinary transformations (ar_9:16,c_fill,g_auto) and paste the URL here.',
              hidden: ({ parent }) => parent?.type !== 'video',
            }),
            defineField({
              name: 'videoPoster',
              title: 'Video Poster Image',
              type: 'image',
              description: 'Shown while video loads. Upload a still from the video.',
              options: { hotspot: true },
              hidden: ({ parent }) => parent?.type !== 'video',
              fields: [
                defineField({ name: 'alt', type: 'string', title: 'Alt Text' }),
              ],
            }),
            defineField({
              name: 'caption',
              title: 'Caption (optional)',
              type: 'string',
              description: 'Shown as a small label on the slide dot/indicator.',
            }),
          ],
          preview: {
            select: { title: 'caption', subtitle: 'type', media: 'image' },
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            prepare({ title, subtitle, media }: { title?: string; subtitle?: string; media?: any }) {
              return {
                title:    title ?? (subtitle === 'video' ? 'Video slide' : 'Photo slide'),
                subtitle: subtitle === 'video' ? '▶ Video' : '🖼 Photo',
                media,
              }
            },
          },
        },
      ],
      validation: (r) => r.max(6),
    }),

    defineField({ name: 'aboutBio', title: 'About — Biography', type: 'array', of: [{ type: 'block' }] }),
    defineField({
      name: 'aboutPhoto', title: 'About — Portrait Photo', type: 'image',
      options: { hotspot: true },
      fields: [defineField({ name: 'alt', type: 'string', title: 'Alt Text' })],
    }),
    defineField({ name: 'patreonUrl',        title: 'Patreon Page URL',     type: 'url', initialValue: 'https://patreon.com/KafuiDey?utm_medium=unknown&utm_source=join_link&utm_campaign=creatorshare_fan&utm_content=copyLink' }),
    defineField({ name: 'youtubeChannelUrl', title: 'YouTube Channel URL',  type: 'url' }),
    defineField({ name: 'spotifyUrl',        title: 'Spotify Show URL',     type: 'url' }),
    defineField({ name: 'applePodcastUrl',   title: 'Apple Podcasts URL',   type: 'url', initialValue: 'https://podcasts.apple.com/gh/podcast/kafui-dey-interviews/id6802999658' }),
    defineField({ name: 'twitterHandle',     title: 'Twitter/X Handle',     type: 'string' }),
    defineField({ name: 'instagramHandle',   title: 'Instagram Handle',     type: 'string' }),
    defineField({ name: 'contactEmail',      title: 'Contact Email',        type: 'string' }),
  ],
  preview: { prepare: () => ({ title: 'Site Settings' }) },
})