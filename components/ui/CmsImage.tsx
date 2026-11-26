import Image, { type ImageProps } from 'next/image'

/**
 * Remote CMS / YouTube images. Sanity and YouTube already serve sized,
 * cached files — sending them through Vercel Image Optimization creates
 * extra transformations, cache writes, and Fluid CPU on every new variant.
 */
export default function CmsImage(props: Omit<ImageProps, 'loader'>) {
  return <Image {...props} unoptimized />
}
