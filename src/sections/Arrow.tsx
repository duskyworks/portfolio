export function Arrow({ direction = 'out' }: { direction?: 'out' | 'left' | 'right' | 'down' }) {
  const angle = { out: -45, left: 180, right: 0, down: 90 }[direction]
  return (
    <svg className="arrow" width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path d="M2 10h15m-6-6 6 6-6 6" transform={`rotate(${angle} 10 10)`}
        stroke="currentColor" strokeWidth="1.6" />
    </svg>
  )
}
