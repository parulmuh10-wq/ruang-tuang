import React from 'react'
import { Check, Layers, Music2, QrCode, Sparkles } from 'lucide-react'
import { MOMENT_CARDS } from '../data/templates'

const TRUST_FEATURES = [
  {
    icon: Sparkles,
    title: 'Banyak Kategori Momen',
    desc: 'Anniversary, Wedding, Ultah & lainnya',
  },
  {
    icon: Layers,
    title: 'Bebas Pilih Gaya Desain',
    desc: 'Spotify Wrapped, Surat Elegan, atau Scrapbook',
  },
  {
    icon: Music2,
    title: 'Upload Foto & MP3 Sendiri',
    desc: 'Ucapan berputar dengan lagumu',
  },
  {
    icon: QrCode,
    title: 'Bayar QRIS · QR Love',
    desc: 'Rp 15.000 langsung dapat Link & QR',
  },
]

export default function MomentSection({ activeCategoryId, onSelectCategory }) {
  return (
    <>
      {/* Trust Strip dalam nuansa Glass Marun */}
      <section className="border-y border-rosegold-start/15 bg-maroon-deep/55 text-cream-main backdrop-blur-md">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 px-4 py-5 sm:px-6 lg:grid-cols-4 lg:gap-6 lg:px-8">
          {TRUST_FEATURES.map((item) => {
            const Icon = item.icon
            return (
              <div key={item.title} className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-rosegold-start/25 bg-rosegold-start/12 text-rosegold-end">
                  <Icon size={18} />
                </span>
                <div className="min-w-0">
                  <p className="truncate font-display text-xs font-bold text-cream-main sm:text-sm">
                    {item.title}
                  </p>
                  <p className="truncate text-[11px] text-cream-soft sm:text-xs">{item.desc}</p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Kategori Momen Umum */}
      <section id="momen" className="px-4 py-16 text-cream-main sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-semibold uppercase tracking-widest text-rosegold-start">
              Langkah 1 · Kategori Momen
            </span>
            <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-cream-main sm:text-4xl">
              Untuk Momen Spesial Apa?
            </h2>
            <p className="mt-2.5 text-sm text-cream-soft sm:text-base">
              Pilih kategori acaramu terlebih dahulu untuk menyesuaikan tema kata, foto, dan pilihan
              gaya kartu yang tersedia.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
            {MOMENT_CARDS.map((card) => {
              const isSelected = activeCategoryId === card.id
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => onSelectCategory(card)}
                  aria-pressed={isSelected}
                  className={`focus-brand group relative rounded-3xl p-2.5 text-left transition-all hover:-translate-y-1 ${
                    isSelected
                      ? 'border-2 border-rosegold-start bg-rosegold-start/15 ring-2 ring-rosegold-start/20 shadow-brand backdrop-blur-md'
                      : 'glass-card hover:border-rosegold-start/45'
                  }`}
                >
                  {isSelected && (
                    <span className="bg-rosegold-gradient absolute right-4 top-4 z-10 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold text-maroon-deep shadow">
                      <Check size={10} strokeWidth={3} />
                      Aktif
                    </span>
                  )}
                  <div className="aspect-square w-full overflow-hidden rounded-2xl border border-rosegold-start/15 bg-maroon-deep">
                    <img
                      src={card.image}
                      alt={card.label}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <p className="mt-2.5 px-1 font-display text-sm font-bold text-cream-main">
                    {card.label}
                  </p>
                  <p className="px-1 pb-0.5 text-[11px] font-medium text-cream-soft">
                    {card.subtitle}
                  </p>
                </button>
              )
            })}
          </div>
        </div>
      </section>
    </>
  )
}
