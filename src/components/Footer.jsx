import React from 'react'
import { BrandMark } from './Navbar'

export default function Footer({ onNavigate, onOpenCheckStatus, onOpenAdmin }) {
  return (
    <footer className="bg-[#14301E] px-4 py-8 text-white sm:px-6">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-3.5">
          <BrandMark />
          <div className="text-xs text-white/75">
            © 2026 Ruang Tuang · QRIS THE PHATURAS Rp 15.000
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-white/75">
          <button
            type="button"
            onClick={() => onNavigate('beranda')}
            className="focus-brand transition-colors hover:text-white"
          >
            Beranda
          </button>
          <button
            type="button"
            onClick={() => onNavigate('momen')}
            className="focus-brand transition-colors hover:text-white"
          >
            Kategori
          </button>
          <button
            type="button"
            onClick={() => onNavigate('katalog')}
            className="focus-brand transition-colors hover:text-white"
          >
            Gaya Kartu
          </button>
          <button
            type="button"
            onClick={() => onNavigate('studio')}
            className="focus-brand font-bold text-[#5CEB8B] transition-colors hover:text-white"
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
            className="focus-brand text-white/50 transition-colors hover:text-white"
          >
            Admin
          </button>
        </div>
      </div>
    </footer>
  )
}
