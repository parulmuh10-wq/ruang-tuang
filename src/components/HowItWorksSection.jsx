import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Minus } from 'lucide-react'
import SectionBadge from './ui/SectionBadge'
import { HOW_IT_WORKS, FAQS } from '../data/templates'

export default function HowItWorksSection() {
  const [openFaq, setOpenFaq] = useState(0)

  return (
    <section className="px-4 py-14 sm:px-6 lg:py-20">
      <div className="mx-auto max-w-7xl space-y-12">
        {/* Three-Step Bento Strip */}
        <div>
          <div className="mb-8 space-y-4">
            <SectionBadge label="CARA KERJA" />
            <h2 className="font-display text-3xl font-bold uppercase leading-[1.04] tracking-[-0.03em] text-white sm:text-4xl">
              Tiga langkah sederhana menuju{' '}
              <span className="font-editorial italic font-semibold lowercase text-[#5CEB8B]">
                momen tak terlupakan
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {HOW_IT_WORKS.map((item, idx) => {
              const isGreen = idx === 1
              const isWhite = idx === 0
              return (
                <div
                  key={item.step}
                  className={`rounded-3xl p-6 sm:p-7 ${
                    isGreen
                      ? 'bg-[#1DB954] text-[#07110A] shadow-brand'
                      : isWhite
                        ? 'bg-white text-[#07110A]'
                        : 'glass-panel text-white'
                  }`}
                >
                  <span
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-full font-display text-sm font-bold tabular-nums ${
                      isGreen
                        ? 'bg-[#07110A] text-[#5CEB8B]'
                        : isWhite
                          ? 'bg-[#07110A] text-white'
                          : 'bg-[#1DB954] text-[#07110A]'
                    }`}
                  >
                    {item.step}
                  </span>
                  <h3 className="mt-5 font-display text-xl font-bold tracking-[-0.02em]">
                    {item.title}
                  </h3>
                  <p
                    className={`mt-2 text-sm leading-relaxed ${
                      isGreen
                        ? 'text-[#082411]'
                        : isWhite
                          ? 'text-[#3F4A42]'
                          : 'text-white/70'
                    }`}
                  >
                    {item.desc}
                  </p>
                </div>
              )
            })}
          </div>
        </div>

        {/* FAQ Accordion */}
        <div className="grid grid-cols-1 gap-8 rounded-3xl border border-white/12 bg-[#111111] p-6 sm:p-10 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-4">
            <SectionBadge label="TANYA JAWAB" />
            <h3 className="font-display text-2xl font-bold uppercase tracking-[-0.02em] text-white sm:text-3xl">
              Hal yang sering ditanyakan
            </h3>
            <p className="text-sm leading-relaxed text-white/65">
              Semua yang perlu kamu tahu sebelum menuangkan ucapan dan membagikannya ke pasangan.
            </p>
          </div>

          <div className="divide-y divide-white/10 lg:col-span-8">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx
              return (
                <div key={faq.q} className="py-4 first:pt-0 last:pb-0">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="focus-ember flex w-full items-center justify-between gap-4 rounded-xl py-1 text-left"
                  >
                    <span className="font-display text-base font-semibold text-white">
                      {faq.q}
                    </span>
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
                        isOpen
                          ? 'border-[#1DB954] bg-[#1DB954] text-[#07110A]'
                          : 'border-white/15 bg-white/5 text-white/75'
                      }`}
                    >
                      {isOpen ? <Minus size={14} /> : <Plus size={14} />}
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="max-w-[65ch] pt-3 text-sm leading-relaxed text-white/70">
                          {faq.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
