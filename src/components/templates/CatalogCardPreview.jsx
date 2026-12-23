import React from 'react'
import { Play, Disc3 } from 'lucide-react'

// Mini preview visual khas edisi Spotify Our Soundtrack di Katalog
export default function CatalogCardPreview({ template }) {
  return (
    <div className="relative flex aspect-[4/3] w-full flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-b from-[#1d523d] via-[#132920] to-[#121212] p-5 text-white ring-1 ring-white/10">
      <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.12em] text-white/75">
        <span className="inline-flex items-center gap-1.5">
          <Disc3 size={14} className="text-[#1ED760]" />
          {template.defaults.extra?.playlistTitle || 'Our Story'}
        </span>
        <span className="rounded-full bg-[#1DB954]/20 px-2.5 py-0.5 text-[#1ED760]">
          4 Track • 3 Voucher
        </span>
      </div>

      <div className="flex items-center gap-4">
        <img
          src={template.image}
          alt={template.name}
          loading="lazy"
          className="h-24 w-24 shrink-0 rounded-2xl object-cover shadow-2xl ring-1 ring-white/15 sm:h-28 sm:w-28"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-lg font-extrabold text-white sm:text-xl">
            {template.defaults.title || 'Ucapan Utama'}
          </p>
          <p className="truncate text-xs text-[#B3B3B3] sm:text-sm">
            Dari {template.defaults.sender} • Untuk {template.defaults.recipient}
          </p>
          <div className="mt-3.5 flex items-center gap-3">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/20">
              <div className="h-full w-2/5 rounded-full bg-[#1ED760]" />
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1DB954] text-[#0A0A0A] shadow-lg">
              <Play size={14} fill="currentColor" className="ml-0.5" />
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-black/45 p-1.5 text-center text-[11px] font-semibold">
        <span className="rounded-lg bg-white/15 py-1.5 text-[#1ED760]">Diputar</span>
        <span className="py-1.5 text-white/75">Playlist</span>
        <span className="py-1.5 text-white/75">Wrapped</span>
      </div>
    </div>
  )
}
