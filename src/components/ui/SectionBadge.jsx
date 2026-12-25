import React from 'react'

export default function SectionBadge({ label, tone = 'dark', className = '' }) {
  const toneClass =
    tone === 'light'
      ? 'bg-cream-main/90 border-rosegold-start/30 text-maroon-deep'
      : tone === 'rosegold' || tone === 'green'
        ? 'bg-rosegold-start/15 border-rosegold-start/35 text-rosegold-end'
        : 'glass-card text-rosegold-end'

  const dotClass =
    tone === 'light'
      ? 'bg-maroon-mauve'
      : 'bg-rosegold-start shadow-[0_0_10px_rgba(242,162,162,0.85)]'

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-display text-[11px] font-bold uppercase tracking-[0.14em] ${toneClass} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
      {label}
    </span>
  )
}
