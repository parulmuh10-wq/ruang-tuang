import React from 'react'

export default function SectionBadge({ label, tone = 'dark', className = '' }) {
  const toneClass =
    tone === 'light'
      ? 'bg-[#07110A]/8 border-[#07110A]/15 text-[#07110A]'
      : tone === 'green'
        ? 'bg-[#07110A]/12 border-[#07110A]/20 text-[#07110A]'
        : 'bg-white/10 border-white/15 text-white/90 backdrop-blur-md'

  const dotClass =
    tone === 'green' ? 'bg-[#07110A]' : 'bg-[#1ED760] shadow-[0_0_10px_rgba(30,215,96,0.9)]'

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-display text-[11px] font-semibold uppercase tracking-[0.14em] ${toneClass} ${className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
      {label}
    </span>
  )
}
