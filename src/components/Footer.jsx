import React from 'react'
import { BrandMark } from './Navbar'
import PillButton from './ui/PillButton'

export default function Footer({ onNavigate, onOpenAdmin }) {
  return (
    <footer className="px-4 pb-10 pt-8 sm:px-6">
      <div className="brand-glow-card relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] border border-white/12 p-7 sm:p-12">
        <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
          <div className="max-w-xl space-y-5">
            <div className="flex items-center gap-2.5">
              <BrandMark size={32} />
              <span className="font-display text-base font-bold tracking-[0.04em] text-white">
                RUANG <span className="text-[#5CEB8B]">TUANG</span>
              </span>
            </div>
            <h2 className="font-display text-3xl font-bold uppercase leading-[1.02] tracking-[-0.03em] text-white sm:text-5xl">
              Tuangkan rasa sebelum{' '}
              <span className="font-editorial italic font-semibold lowercase text-[#5CEB8B]">
                momennya lewat
              </span>
            </h2>
            <p className="max-w-md text-sm leading-relaxed text-white/70">
              Mulai dari satu playlist digital seharga Rp 15.000 via QRIS yang bisa dibuka
              selamanya lewat link pendek &amp; QR berbentuk Love.
            </p>
          </div>

          <div className="flex flex-col items-start gap-6 lg:items-end">
            <PillButton variant="brand" size="lg" onClick={() => onNavigate('studio')}>
              Mulai di Studio
            </PillButton>

            <div className="flex flex-wrap items-center gap-5 font-display text-xs font-semibold uppercase tracking-[0.08em] text-white/65">
              <button
                type="button"
                onClick={() => onNavigate('beranda')}
                className="focus-brand rounded transition-colors hover:text-white"
              >
                Beranda
              </button>
              <button
                type="button"
                onClick={() => onNavigate('katalog')}
                className="focus-brand rounded transition-colors hover:text-white"
              >
                Katalog
              </button>
              <button
                type="button"
                onClick={() => onNavigate('studio')}
                className="focus-brand rounded text-[#5CEB8B] transition-colors hover:text-white"
              >
                Studio
              </button>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="focus-brand rounded text-white/50 transition-colors hover:text-[#5CEB8B]"
              >
                Admin
              </button>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-xs text-white/50">
          <span>© 2026 Ruang Tuang. Seluruh hak cipta dilindungi.</span>
          <span>Pembayaran eksklusif via QRIS THE PHATURAS · Rp 15.000</span>
        </div>
      </div>
    </footer>
  )
}
