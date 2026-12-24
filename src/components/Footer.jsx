import React from 'react'
import { BrandMark } from './Navbar'

export default function Footer({ onNavigate, onOpenCheckStatus, onOpenAdmin }) {
  return (
    <footer className="border-t border-white/10 px-4 py-8 sm:px-6">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <BrandMark size={24} />
          <div className="text-xs text-white/55">
            <span className="font-semibold text-white">Ruang Tuang</span> · © 2026 · QRIS THE
            PHATURAS Rp 15.000
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-white/60">
          <button
            type="button"
            onClick={() => onNavigate('beranda')}
            className="focus-brand transition-colors hover:text-white"
          >
            Beranda
          </button>
          <button
            type="button"
            onClick={() => onNavigate('katalog')}
            className="focus-brand transition-colors hover:text-white"
          >
            Tutorial
          </button>
          <button
            type="button"
            onClick={() => onNavigate('studio')}
            className="focus-brand text-[#1ED760] transition-colors hover:text-white"
          >
            Studio
          </button>
          {onOpenCheckStatus && (
            <button
              type="button"
              onClick={onOpenCheckStatus}
              className="focus-brand transition-colors hover:text-white"
            >
              Cek Pesanan
            </button>
          )}
          <button
            type="button"
            onClick={onOpenAdmin}
            className="focus-brand text-white/40 transition-colors hover:text-white"
          >
            Admin
          </button>
        </div>
      </div>
    </footer>
  )
}
