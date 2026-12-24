import React from 'react'
import { ArrowRight, Eye, Heart, Music2, Star } from 'lucide-react'

export default function HeroSection({
  featuredTemplate,
  onOpenStudio,
  onNavigateCatalog,
  onPreviewFeatured,
}) {
  return (
    <section
      id="beranda"
      className="pawzo-hero-gradient relative overflow-hidden text-white"
    >
      {/* Subtle decorative silhouettes along left edge (matching reference editorial texture) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 w-44 opacity-[0.07]">
        <Music2 size={54} className="absolute left-6 top-14 -rotate-12 text-[#5CEB8B]" />
        <Heart size={42} className="absolute left-12 top-56 rotate-12 text-[#5CEB8B]" fill="currentColor" />
        <Music2 size={46} className="absolute bottom-14 left-4 rotate-6 text-[#5CEB8B]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:py-16">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Editorial Headline + CTAs + 3 Inline Numbers */}
          <div className="space-y-5 lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/25 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.08em] text-white/90">
              <span className="size-1.5 rounded-full bg-[#5CEB8B]" />
              Siap dalam 5 menit · Via QRIS
            </span>

            <h1 className="font-display text-4xl font-extrabold leading-[1.06] tracking-tight text-balance text-white sm:text-5xl lg:text-[3.35rem]">
              Kebahagiaan lewat{' '}
              <span className="text-[#5CEB8B]">playlist ucapan</span> — langsung ke hati mereka.
            </h1>

            <p className="max-w-lg text-sm leading-relaxed text-pretty text-white/85 sm:text-base">
              Edit 4 track cerita, ganti foto kenangan, voucher kencan, dan upload lagu MP3
              favoritmu sendiri — bagikan lewat Link Pendek &amp; QR Love.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onOpenStudio(featuredTemplate)}
                className="focus-brand inline-flex items-center gap-2 rounded-full bg-[#5CEB8B] px-6 py-3 text-sm font-extrabold text-[#072110] shadow-md transition-colors hover:bg-[#7CF2A3]"
              >
                Buat Sekarang
                <ArrowRight size={15} />
              </button>

              {onPreviewFeatured && (
                <button
                  type="button"
                  onClick={() => onPreviewFeatured(featuredTemplate)}
                  className="focus-brand inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
                >
                  <Eye size={15} />
                  Preview Contoh
                </button>
              )}

              <button
                type="button"
                onClick={onNavigateCatalog}
                className="focus-brand px-2 py-2 text-xs font-semibold text-white/80 underline underline-offset-4 transition-colors hover:text-[#5CEB8B] sm:text-sm"
              >
                Video Tutorial
              </button>
            </div>

            {/* 3 Clean Inline Metric Items (PAWZO reference style) */}
            <div className="flex flex-wrap items-center gap-7 pt-3 sm:gap-10">
              <div>
                <p className="font-display text-2xl font-extrabold tabular-nums text-white sm:text-[1.7rem]">
                  Rp 15 rb
                </p>
                <p className="text-xs text-white/70">Sekali bayar QRIS</p>
              </div>
              <div>
                <p className="font-display text-2xl font-extrabold tabular-nums text-white sm:text-[1.7rem]">
                  4 Track
                </p>
                <p className="text-xs text-white/70">Foto, lirik &amp; MP3</p>
              </div>
              <div>
                <p className="flex items-center gap-1 font-display text-2xl font-extrabold text-white sm:text-[1.7rem]">
                  QR Love
                  <Star size={18} className="text-[#5CEB8B]" fill="currentColor" />
                </p>
                <p className="text-xs text-white/70">Link pendek instan</p>
              </div>
            </div>

            <p className="text-xs text-white/65">
              Tanpa install aplikasi · Buka langsung di browser HP &amp; laptop
            </p>
          </div>

          {/* Right Column: Seamless 3D Emerald & Cream Illustration */}
          <div className="flex justify-center lg:col-span-6 lg:justify-end">
            <img
              src="./images/hero-3d-emerald.jpg"
              alt="Ilustrasi 3D amplop ucapan, piringan lagu, headphone, dan hati Ruang Tuang"
              className="w-full max-w-[360px] object-contain sm:max-w-[430px] lg:max-w-[490px] [mask-image:radial-gradient(circle_at_center,black_52%,transparent_76%)] [-webkit-mask-image:radial-gradient(circle_at_center,black_52%,transparent_76%)]"
            />
          </div>
        </div>
      </div>
    </section>
  )
}
