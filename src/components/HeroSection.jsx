import React from 'react'
import { ArrowRight, Eye } from 'lucide-react'

export default function HeroSection({
  featuredTemplate,
  onOpenStudio,
  onNavigateCatalog,
  onPreviewFeatured,
}) {
  return (
    <section
      id="beranda"
      className="border-b border-white/10 px-4 pt-10 pb-8 sm:px-6 sm:pt-14 sm:pb-12"
    >
      <div className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-1 text-xs font-medium text-white/80">
          <span className="size-1.5 rounded-full bg-[#1DB954]" />
          Kartu Ucapan Spotify · Rp 15.000
        </span>

        <h1 className="mt-5 font-display text-3xl font-bold tracking-tight text-balance text-white sm:text-5xl">
          Buat playlist ucapan Spotify versimu sendiri.
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-pretty text-white/65 sm:text-base">
          Edit 4 track cerita, ganti foto, tambah voucher kencan, dan upload lagu MP3 favoritmu —
          lalu bagikan lewat Link Pendek atau QR Love.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onOpenStudio(featuredTemplate)}
            className="focus-brand inline-flex items-center gap-2 rounded-full bg-[#1DB954] px-6 py-2.5 text-sm font-bold text-[#07110A] transition-colors hover:bg-[#1ED760]"
          >
            Mulai Edit di Studio
            <ArrowRight size={15} />
          </button>

          {onPreviewFeatured && (
            <button
              type="button"
              onClick={() => onPreviewFeatured(featuredTemplate)}
              className="focus-brand inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              <Eye size={15} />
              Preview Contoh
            </button>
          )}

          <button
            type="button"
            onClick={onNavigateCatalog}
            className="focus-brand px-3 py-2 text-sm font-medium text-white/65 transition-colors hover:text-[#5CEB8B]"
          >
            Lihat Tutorial
          </button>
        </div>
      </div>
    </section>
  )
}
