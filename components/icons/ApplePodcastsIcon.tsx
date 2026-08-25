type ApplePodcastsIconProps = {
  className?: string
  size?: number
  /** `app` = purple rounded badge used in the header; `mark` = official symbol */
  variant?: 'mark' | 'app'
}

/** Official Apple Podcasts symbol: two broadcast rings + person (head + capsule body). */
function PodcastGlyph() {
  return (
    <>
      <circle cx="12" cy="12" r="8.15" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="5.3" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="9.6" r="1.75" fill="currentColor" />
      <rect x="10.1" y="12.1" width="3.8" height="4.15" rx="1.9" fill="currentColor" />
    </>
  )
}

export default function ApplePodcastsIcon({
  className,
  size = 24,
  variant = 'mark',
}: ApplePodcastsIconProps) {
  if (variant === 'app') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        className={className}
        fill="none"
        aria-hidden="true"
      >
        <rect width="24" height="24" rx="5.5" fill="#9933FF" />
        <g style={{ color: '#fff' }}>
          <PodcastGlyph />
        </g>
      </svg>
    )
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <PodcastGlyph />
    </svg>
  )
}
