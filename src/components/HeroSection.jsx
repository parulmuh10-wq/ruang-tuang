import React from 'react'
import { ArrowRight, PlayCircle } from 'lucide-react'

export default function HeroSection({
  onExploreCategories,
  onOpenStudio,
  onNavigateTutorial,
}) {
  return (
    <section
      id="beranda"
      className="tertaut-hero-gradient relative overflow-hidden px-4 pb-20 pt-14 text-cream-main sm:px-6 sm:pb-24 sm:pt-20 lg:px-8"
    >
      {/* Cahaya halus dekoratif khas tertaut */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-rosegold-start/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 -left-24 h-80 w-80 rounded-full bg-maroon-mauve/30 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-4xl text-center">
        {/* Badge */}
        <div className="glass-card mb-7 inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium text-rosegold-end sm:text-sm">
          <span className="h-2 w-2 animate-pulse rounded-full bg-rosegold-start" />
          <span>Kartu Ucapan Digital Modern &amp; Personal</span>
        </div>

        {/* Judul Utama */}
        <h1 className="font-display text-4xl font-extrabold leading-tight tracking-tight text-cream-main text-balance sm:text-5xl lg:text-6xl">
          Tautkan Momen Spesial <br className="hidden sm:inline" />
          <span className="text-rosegold-gradient">Lewat Ucapan Digital</span>
        </h1>

        {/* Deskripsi Singkat */}
        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-cream-soft text-pretty sm:text-lg">
          Kirimkan kartu ucapan &amp; undangan digital yang hangat dan unik untuk orang tersayang—mulai
          dari <strong className="text-cream-main">Undangan Diantar Gojek</strong>,{' '}
          <strong className="text-cream-main">Spotify Wrapped</strong> (khusus Anniversary),{' '}
          <strong className="text-cream-main">Surat Elegan</strong>, hingga{' '}
          <strong className="text-cream-main">Scrapbook</strong> lengkap dengan foto &amp; lagu MP3.
        </p>

        {/* Tombol Aksi Hero */}
        <div className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
          <button
            type="button"
            onClick={onOpenStudio}
            className="focus-brand bg-rosegold-gradient inline-flex w-full items-center justify-center gap-2 rounded-full px-8 py-4 text-base font-semibold text-maroon-deep shadow-brand transition-all hover:brightness-105 active:scale-95 sm:w-auto"
          >
            <span>Coba Buat Ucapan</span>
            <ArrowRight size={18} />
          </button>

          <button
            type="button"
            onClick={onExploreCategories}
            className="focus-brand inline-flex w-full items-center justify-center rounded-full border border-rosegold-start/35 px-8 py-4 text-base font-medium text-cream-main transition-all hover:bg-rosegold-start/10 sm:w-auto"
          >
            Lihat Kategori &amp; Katalog
          </button>
        </div>

        {onNavigateTutorial && (
          <div className="mt-5">
            <button
              type="button"
              onClick={onNavigateTutorial}
              className="focus-brand inline-flex items-center gap-1.5 text-xs font-medium text-cream-soft underline underline-offset-4 transition-colors hover:text-rosegold-end sm:text-sm"
            >
              <PlayCircle size={15} className="text-rosegold-start" />
              Tonton Video Tutorial Spotify Wrapped
            </button>
          </div>
        )}

        {/* Highlight Statistik Ringkas */}
        <div className="mx-auto mt-12 grid max-w-xl grid-cols-3 gap-4 border-t border-rosegold-start/15 pt-8">
          <div>
            <p className="font-display text-2xl font-extrabold tabular-nums text-cream-main sm:text-3xl">
              6 Kategori
            </p>
            <p className="mt-1 text-xs text-cream-soft sm:text-sm">Anniversary, Wedding &amp; Lainnya</p>
          </div>
          <div>
            <p className="font-display text-2xl font-extrabold text-rosegold-end sm:text-3xl">
              4 Gaya
            </p>
            <p className="mt-1 text-xs text-cream-soft sm:text-sm">
              Gojek, Spotify Wrapped, Surat &amp; Scrapbook
            </p>
          </div>
          <div>
            <p className="font-display text-2xl font-extrabold tabular-nums text-cream-main sm:text-3xl">
              Rp 15 rb
            </p>
            <p className="mt-1 text-xs text-cream-soft sm:text-sm">Link Pendek &amp; QR Love</p>
          </div>
        </div>
      </div>
    </section>
  )
}
