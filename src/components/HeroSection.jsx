import React from 'react'
import { motion } from 'framer-motion'
import { ArrowDownRight } from 'lucide-react'
import PillButton from './ui/PillButton'
import SectionBadge from './ui/SectionBadge'
import { HERO_STATS } from '../data/templates'

const ease = [0.22, 1, 0.36, 1]

export default function HeroSection({ featuredTemplate, onOpenStudio, onNavigateCatalog }) {
  return (
    <section
      id="beranda"
      className="px-3 pt-20 pb-6 sm:px-6 sm:pt-24 lg:pb-10"
    >
      <div className="brand-glow-hero relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] border border-white/12 px-6 py-12 sm:rounded-[2.25rem] sm:px-10 sm:py-16 lg:px-16 lg:py-20">
        {/* Subtle emerald ambient glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-28 h-[420px] w-[420px] rounded-full bg-[#1DB954]/28 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-10 h-[320px] w-[320px] rounded-full bg-[#0E6A31]/30 blur-[110px]"
        />

        <div className="relative z-10 flex flex-col items-start justify-between gap-12 lg:flex-row lg:items-end">
          {/* Main Headline Block */}
          <div className="max-w-3xl space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease }}
            >
              <SectionBadge label="RUANG TUANG STUDIO" />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.06, ease }}
              className="font-display text-balance text-[2.4rem] font-bold uppercase leading-[0.98] tracking-[-0.03em] text-white sm:text-6xl lg:text-[4.6rem]"
            >
              Kami merangkai momen yang{' '}
              <span className="font-editorial italic font-semibold tracking-[-0.01em] text-[#5CEB8B] lowercase sm:text-[1.08em]">
                abadi selamanya
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.14, ease }}
              className="max-w-2xl text-sm leading-relaxed text-white/75 sm:text-base"
            >
              Platform kartu ucapan digital interaktif bergaya Spotify lengkap dengan 4 track
              pesan, lirik tersinkronisasi, voucher kencan, dan rangkuman Wrapped. Cukup Rp 15.000
              via QRIS — bagikan lewat link pendek &amp; QR Code berbentuk Love.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2, ease }}
              className="flex flex-wrap items-center gap-3 pt-1"
            >
              <PillButton variant="brand" size="lg" onClick={() => onOpenStudio(featuredTemplate)}>
                Buat Ucapan Sekarang
              </PillButton>
              <PillButton
                variant="glass"
                size="lg"
                icon={ArrowDownRight}
                onClick={onNavigateCatalog}
              >
                Lihat Katalog
              </PillButton>
            </motion.div>
          </div>

          {/* Stat Bento Pair (White + Glass) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.26, ease }}
            className="grid w-full max-w-md grid-cols-2 gap-3.5 sm:gap-4 lg:w-[340px] lg:shrink-0"
          >
            {HERO_STATS.map((stat) =>
              stat.surface === 'white' ? (
                <div
                  key={stat.label}
                  className="rounded-3xl bg-white p-5 text-[#07110A] shadow-glass"
                >
                  <p className="font-display text-3xl font-bold tracking-[-0.03em] tabular-nums sm:text-4xl">
                    {stat.value}
                  </p>
                  <p className="mt-1.5 text-xs font-medium text-[#3F4A42] sm:text-[13px]">
                    {stat.label}
                  </p>
                </div>
              ) : (
                <div
                  key={stat.label}
                  className="glass-panel rounded-3xl p-5 text-white"
                >
                  <p className="font-display text-3xl font-bold tracking-[-0.03em] tabular-nums text-[#5CEB8B] sm:text-4xl">
                    {stat.value}
                  </p>
                  <p className="mt-1.5 text-xs font-medium text-white/75 sm:text-[13px]">
                    {stat.label}
                  </p>
                </div>
              )
            )}
          </motion.div>
        </div>
      </div>
    </section>
  )
}
