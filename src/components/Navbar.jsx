import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import PillButton from './ui/PillButton'

const NAV_ITEMS = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'katalog', label: 'Katalog' },
  { id: 'studio', label: 'Studio' },
]

export function BrandMark({ size = 28 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="32" height="32" rx="10" fill="#1DB954" />
      <path
        d="M8 11.5L16 17.5L24 11.5"
        stroke="#0A0A0A"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="8"
        y="10.5"
        width="16"
        height="11.5"
        rx="2.6"
        stroke="#0A0A0A"
        strokeWidth="2.2"
      />
    </svg>
  )
}

export default function Navbar({ activeSection, onNavigate }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLink = (id) => {
    setMobileOpen(false)
    onNavigate(id)
  }

  return (
    <header className="fixed inset-x-0 top-4 z-40 px-4 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <nav
          aria-label="Navigasi utama"
          className="glass-nav flex items-center justify-between gap-3 rounded-full py-2 pl-3 pr-2 shadow-glass"
        >
          {/* Logo */}
          <button
            type="button"
            onClick={() => handleLink('beranda')}
            className="focus-ember flex items-center gap-2.5 rounded-full pr-2 text-left"
          >
            <BrandMark size={30} />
            <span className="font-display text-sm font-bold tracking-[0.04em] text-white sm:text-[15px]">
              RUANG <span className="text-[#5CEB8B]">TUANG</span>
            </span>
          </button>

          {/* Desktop Center Pill Links */}
          <div className="hidden items-center gap-1 rounded-full bg-white/[0.06] p-1 md:flex">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLink(item.id)}
                  className={`focus-ember relative rounded-full px-4 py-1.5 font-display text-xs font-semibold uppercase tracking-[0.08em] transition-colors ${
                    isActive ? 'text-[#0A0A0A]' : 'text-white/75 hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeNavPill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-white"
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </button>
              )
            })}
          </div>

          {/* Right Action */}
          <div className="flex items-center gap-2">
            <PillButton
              variant="ember"
              size="sm"
              onClick={() => handleLink('studio')}
              className="hidden sm:inline-flex"
            >
              Buat Sekarang
            </PillButton>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
              aria-expanded={mobileOpen}
              className="focus-ember flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white md:hidden"
            >
              {mobileOpen ? <X size={17} /> : <Menu size={17} />}
            </button>
          </div>
        </nav>

        {/* Mobile Drawer Pill */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="glass-nav mt-2.5 overflow-hidden rounded-3xl p-3 shadow-glass md:hidden"
            >
              <div className="flex flex-col gap-1">
                {NAV_ITEMS.map((item) => {
                  const isActive = activeSection === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleLink(item.id)}
                      className={`focus-ember flex items-center justify-between rounded-2xl px-4 py-3 text-left font-display text-sm font-semibold uppercase tracking-[0.06em] transition-colors ${
                        isActive
                          ? 'bg-white text-[#0A0A0A]'
                          : 'text-white/80 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  )
                })}
                <div className="mt-2 pt-2 border-t border-white/10">
                  <PillButton
                    variant="ember"
                    onClick={() => handleLink('studio')}
                    className="w-full"
                  >
                    Buat Ucapan Sekarang
                  </PillButton>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  )
}
