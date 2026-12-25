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
      {/* Mint-Cream 4-Item General Trust Strip */}
      <section className="border-y border-[#DCE9DE] bg-[#EBF3EC] text-[#14261A]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-5 sm:px-6 lg:grid-cols-4 lg:gap-6">
          {TRUST_FEATURES.map((item) => {
            const Icon = item.icon
            return (
              <div key={item.title} className="flex items-center gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[#D2E2D5] bg-white text-[#15803D] shadow-xs">
                  <Icon size={18} />
                </span>
                <div className="min-w-0">
                  <p className="truncate font-display text-xs font-bold text-[#14261A] sm:text-sm">
                    {item.title}
                  </p>
                  <p className="truncate text-[11px] text-[#53685A] sm:text-xs">{item.desc}</p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Tier 2: General Categories ("1. Pilih Kategori Ucapan") */}
      <section id="momen" className="bg-[#FAF9F5] px-4 py-12 text-[#14261A] sm:px-6 sm:py-16">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <span className="font-display text-[11px] font-bold uppercase tracking-[0.12em] text-[#15803D]">
                Langkah 1 · Kategori Umum
              </span>
              <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-[#14261A] sm:text-3xl">
                Untuk momen spesial apa?
              </h2>
              <p className="mt-1 text-sm text-[#4D6354]">
                Klik kategori acara (Anniversary, Wedding, Ulang Tahun, Wisuda, dll) untuk melihat
                pilihan gaya kartunya.
              </p>
            </div>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
            {MOMENT_CARDS.map((card) => {
              const isSelected = activeCategoryId === card.id
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => onSelectCategory(card)}
                  aria-pressed={isSelected}
                  className={`focus-brand group relative rounded-2xl border p-2.5 text-left transition-all hover:-translate-y-1 ${
                    isSelected
                      ? 'border-[#1DB954] bg-[#F1FAF3] ring-2 ring-[#1DB954]/30 shadow-md'
                      : 'border-[#E3EAE4] bg-white shadow-[0_4px_14px_rgba(16,40,24,0.04)] hover:border-[#1DB954]/50 hover:shadow-md'
                  }`}
                >
                  {isSelected && (
                    <span className="absolute right-4 top-4 z-10 inline-flex items-center gap-1 rounded-full bg-[#1DB954] px-2 py-0.5 text-[10px] font-bold text-white shadow-sm">
                      <Check size={10} strokeWidth={3} />
                      Aktif
                    </span>
                  )}
                  <div className="aspect-square w-full overflow-hidden rounded-xl bg-[#EEF3EE]">
                    <img
                      src={card.image}
                      alt={card.label}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <p className="mt-2.5 px-1 font-display text-sm font-bold text-[#14261A]">
                    {card.label}
                  </p>
                  <p className="px-1 pb-0.5 text-[11px] font-medium text-[#64786B]">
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
