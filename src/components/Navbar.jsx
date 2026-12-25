import React, { useId, useState } from 'react'
import { Menu, X } from 'lucide-react'

const NAV_ITEMS = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'momen', label: 'Kategori' },
  { id: 'katalog', label: 'Katalog' },
  { id: 'studio', label: 'Coba Kartu' },
  { id: 'harga', label: 'Harga' },
]

export function BrandMark({ compact = false, tone = 'light' }) {
  const uid = useId().replace(/:/g, '')
  const gradId = `tertautLogoGrad_${uid}`
  const isDarkInk = tone === 'dark'

  return (
    <span className="group inline-flex items-center gap-2.5">
      <svg
        width={compact ? 32 : 40}
        height={compact ? 22 : 27}
        viewBox="0 0 64 42"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 transition-transform duration-300 group-hover:scale-105"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="4" y1="6" x2="60" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor={isDarkInk ? '#7D2948' : '#F2A2A2'} />
            <stop offset="100%" stopColor={isDarkInk ? '#C86D82' : '#F7C5B8'} />
          </linearGradient>
        </defs>
        <path
          d="M20 9C12.8203 9 7 14.3726 7 21C7 27.6274 12.8203 33 20 33C25.5 33 29.2 29.4 32 25.5"
          stroke={`url(#${gradId})`}
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <path
          d="M44 33C51.1797 33 57 27.6274 57 21C57 14.3726 51.1797 9 44 9C38.5 9 34.8 12.6 32 16.5"
          stroke={`url(#${gradId})`}
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <path
          d="M20 9C26.5 9 30.8 15.2 35.2 21.5C38.2 25.8 40.6 33 44 33"
          stroke={`url(#${gradId})`}
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <path
          d="M27.5 23.2L36.5 18.8"
          stroke={isDarkInk ? '#FFFFFF' : '#240A13'}
          strokeWidth="8"
          strokeLinecap="round"
          opacity={isDarkInk ? '0.65' : '0.4'}
        />
        <path
          d="M44 9C37.5 9 33.2 15.2 28.8 21.5C25.8 25.8 23.4 33 20 33"
          stroke={`url(#${gradId})`}
          strokeWidth="5.5"
          strokeLinecap="round"
        />
      </svg>
      <span
        className={`font-display font-extrabold lowercase tracking-tight ${
          isDarkInk ? 'text-maroon-deep' : 'text-cream-main'
        } ${compact ? 'text-xl' : 'text-2xl'}`}
      >
        tertaut
      </span>
    </span>
  )
}

export default function Navbar({ activeSection, onNavigate, onOpenCheckStatus }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLink = (id) => {
    setMobileOpen(false)
    onNavigate(id)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-rosegold-start/15 bg-maroon-deep/95 text-cream-main backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:h-20 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => handleLink('beranda')}
          className="focus-brand flex items-center rounded-xl py-1 text-left"
          aria-label="tertaut beranda"
        >
          <BrandMark />
        </button>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-7 md:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleLink(item.id)}
                className={`focus-brand rounded-md px-1 py-1 text-sm font-medium transition-colors ${
                  isActive
                    ? 'font-semibold text-rosegold-end'
                    : 'text-cream-soft hover:text-cream-main'
                }`}
              >
                {item.label}
              </button>
            )
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          {onOpenCheckStatus && (
            <button
              type="button"
              onClick={onOpenCheckStatus}
              className="focus-brand hidden rounded-full border border-rosegold-start/30 bg-white/5 px-4 py-2 text-xs font-semibold text-cream-main transition-colors hover:bg-rosegold-start/15 sm:inline-flex"
            >
              Cek Pesanan
            </button>
          )}

          <button
            type="button"
            onClick={() => handleLink('studio')}
            className="focus-brand bg-rosegold-gradient hidden items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold text-maroon-deep shadow-brand transition-all hover:brightness-105 active:scale-95 sm:inline-flex"
          >
            Buat Ucapan
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={mobileOpen}
            className="focus-brand flex size-10 items-center justify-center rounded-xl border border-rosegold-start/20 bg-white/5 text-cream-main hover:bg-white/10 md:hidden"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-rosegold-start/15 bg-maroon-deep/95 px-4 pb-5 pt-3 backdrop-blur-xl md:hidden">
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLink(item.id)}
                  className={`focus-brand rounded-xl px-3.5 py-2.5 text-left text-sm font-medium ${
                    isActive
                      ? 'bg-rosegold-start/15 text-rosegold-end'
                      : 'text-cream-soft hover:bg-white/5 hover:text-cream-main'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
            <div className="mt-2 flex flex-col gap-2 border-t border-rosegold-start/15 pt-3">
              {onOpenCheckStatus && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false)
                    onOpenCheckStatus()
                  }}
                  className="focus-brand w-full rounded-full border border-rosegold-start/30 bg-white/5 py-2.5 text-xs font-semibold text-cream-main"
                >
                  Cek Status Pesanan
                </button>
              )}
              <button
                type="button"
                onClick={() => handleLink('studio')}
                className="focus-brand bg-rosegold-gradient w-full rounded-full py-3 text-sm font-semibold text-maroon-deep shadow-brand"
              >
                Buat Ucapan Sekarang
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
