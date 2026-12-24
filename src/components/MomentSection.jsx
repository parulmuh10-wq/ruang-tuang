import React from 'react'
import { Music2, QrCode, ShieldCheck, Zap } from 'lucide-react'
import { MOMENT_CARDS } from '../data/templates'

const TRUST_FEATURES = [
  {
    icon: Zap,
    title: 'Langsung Jadi',
    desc: 'Edit real-time & cek hasil instan',
  },
  {
    icon: ShieldCheck,
    title: 'QRIS Rp 15.000',
    desc: 'Bayar mudah, konfirmasi ke WA',
  },
  {
    icon: Music2,
    title: 'Upload MP3 Sendiri',
    desc: 'Per track atau 1 lagu semua',
  },
  {
    icon: QrCode,
    title: 'Link & QR Love',
    desc: 'Siap dikirim chat atau dicetak',
  },
]

export default function MomentSection({ onSelectMoment }) {
  return (
    <>
      {/* Mint-Cream 4-Item Trust Strip (matching reference middle bar) */}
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

      {/* Warm Ivory Moment Selector ("Untuk momen spesial apa?") */}
      <section id="momen" className="bg-[#FAF9F5] px-4 py-12 text-[#14261A] sm:px-6 sm:py-16">
        <div className="mx-auto max-w-7xl">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-[#14261A] sm:text-3xl">
            Untuk momen spesial apa?
          </h2>
          <p className="mt-1.5 text-sm text-[#4D6354]">
            Pilih momenmu — kami siapkan foto, kata-kata &amp; struktur track otomatis di Studio.
          </p>

          <div className="mt-7 grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
            {MOMENT_CARDS.map((card) => (
              <button
                key={card.id}
                type="button"
                onClick={() => onSelectMoment(card)}
                className="focus-brand group rounded-2xl border border-[#E3EAE4] bg-white p-2.5 text-left shadow-[0_4px_14px_rgba(16,40,24,0.04)] transition-all hover:-translate-y-1 hover:border-[#1DB954]/60 hover:shadow-md"
              >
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
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
