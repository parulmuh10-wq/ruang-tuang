import React, { useEffect, useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowLeft,
  Check,
  X,
  Trash2,
  ExternalLink,
  Copy,
  QrCode,
  RefreshCw,
  ShieldCheck,
  LogOut,
  Eye,
  Clock,
  CheckCircle2,
  XCircle,
} from 'lucide-react'
import {
  adminGetSession,
  adminSignIn,
  adminSignOut,
  adminListOrders,
  adminUpdateOrderStatus,
  adminDeleteOrder,
  isSupabaseConfigured,
} from '../utils/supabaseClient'
import { formatIDR } from '../utils/shareLink'
import LoveQRCode from './LoveQRCode'
import { BrandMark } from './Navbar'

const STATUS_BADGES = {
  pending: {
    label: 'Menunggu Verifikasi',
    cls: 'bg-amber-500/15 text-amber-200 border-amber-400/35',
    icon: Clock,
  },
  approved: {
    label: 'Lunas / Disetujui',
    cls: 'bg-[#1DB954]/20 text-[#6EE294] border-[#1DB954]/45',
    icon: CheckCircle2,
  },
  rejected: {
    label: 'Ditolak',
    cls: 'bg-red-500/15 text-red-200 border-red-400/35',
    icon: XCircle,
  },
}

export default function AdminPanel({ onExit }) {
  const [session, setSession] = useState(null)
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const [signingIn, setSigningIn] = useState(false)

  const [orders, setOrders] = useState([])
  const [loadingOrders, setLoadingOrders] = useState(false)
  const [ordersError, setOrdersError] = useState('')
  const [filter, setFilter] = useState('all')
  const [proofModal, setProofModal] = useState(null)
  const [qrModalOrder, setQrModalOrder] = useState(null)
  const [copiedSlug, setCopiedSlug] = useState('')

  const loadOrders = useCallback(async () => {
    setOrdersError('')
    setLoadingOrders(true)
    try {
      const list = await adminListOrders()
      setOrders(list)
    } catch (err) {
      setOrdersError(err.message || 'Gagal memuat daftar pesanan. Pastikan akun ini memiliki role admin.')
    } finally {
      setLoadingOrders(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    adminGetSession().then((s) => {
      if (!active) return
      setSession(s)
      setCheckingAuth(false)
      if (s) loadOrders()
    })
    return () => {
      active = false
    }
  }, [loadOrders])

  const handleLogin = async (e) => {
    e.preventDefault()
    setAuthError('')
    setSigningIn(true)
    try {
      const s = await adminSignIn(email, password)
      setSession(s)
      setPassword('')
      await loadOrders()
    } catch (err) {
      setAuthError(err.message || 'Login gagal.')
    } finally {
      setSigningIn(false)
    }
  }

  const handleLogout = async () => {
    await adminSignOut()
    setSession(null)
    setOrders([])
  }

  const handleStatus = async (order, nextStatus) => {
    setOrdersError('')
    try {
      await adminUpdateOrderStatus(order.id, order.card_slug, order.order_code, nextStatus)
      setOrders((prev) =>
        prev.map((o) => (o.id === order.id ? { ...o, status: nextStatus } : o))
      )
    } catch (err) {
      setOrdersError(err.message || 'Gagal mengubah status.')
    }
  }

  const handleDelete = async (order) => {
    setOrdersError('')
    try {
      await adminDeleteOrder(order.id, order.order_code)
      setOrders((prev) => prev.filter((o) => o.id !== order.id))
    } catch (err) {
      setOrdersError(err.message || 'Gagal menghapus pesanan.')
    }
  }

  const formatWaNumber = (raw) => {
    const digits = (raw || '').replace(/[^0-9]/g, '')
    if (!digits) return ''
    if (digits.startsWith('0')) return `62${digits.slice(1)}`
    return digits
  }

  const getShareUrl = (slug) => `${window.location.origin}${window.location.pathname}#k=${slug}`

  const handleCopy = async (slug) => {
    try {
      await navigator.clipboard.writeText(getShareUrl(slug))
      setCopiedSlug(slug)
      setTimeout(() => setCopiedSlug(''), 2000)
    } catch {
      // ignore
    }
  }

  const filteredOrders =
    filter === 'all' ? orders : orders.filter((o) => o.status === filter)

  const pendingCount = orders.filter((o) => o.status === 'pending').length
  const approvedCount = orders.filter((o) => o.status === 'approved').length
  const totalRevenue = orders
    .filter((o) => o.status === 'approved')
    .reduce((sum, o) => sum + (o.amount || 0), 0)

  return (
    <div className="min-h-[100dvh] bg-[#0A0A0A] px-4 py-8 text-white sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        {/* Top Bar */}
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BrandMark size={34} />
            <div>
              <h1 className="font-display text-lg font-bold tracking-[0.02em] text-white sm:text-xl">
                Panel Admin <span className="text-[#1ED760]">Ruang Tuang</span>
              </h1>
              <p className="text-xs text-white/55">
                Verifikasi bukti pembayaran QRIS &amp; kelola link kartu
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {session && (
              <button
                type="button"
                onClick={handleLogout}
                className="focus-brand inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 font-display text-xs font-semibold text-white/80 hover:bg-white/15"
              >
                <LogOut size={14} />
                Keluar
              </button>
            )}
            <button
              type="button"
              onClick={onExit}
              className="focus-brand inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 font-display text-xs font-bold uppercase tracking-[0.06em] text-[#07110A] hover:bg-[#1ED760]"
            >
              <ArrowLeft size={14} />
              Kembali ke Web
            </button>
          </div>
        </header>

        {!isSupabaseConfigured && (
          <div className="rounded-3xl border border-amber-400/35 bg-amber-500/10 p-6 text-sm text-amber-200">
            Supabase belum terkonfigurasi. Pastikan `.env.local` berisi `VITE_SUPABASE_URL` dan
            `VITE_SUPABASE_PUBLISHABLE_KEY`.
          </div>
        )}

        {checkingAuth ? (
          <div className="flex min-h-[50vh] items-center justify-center">
            <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#1DB954] border-t-transparent" />
          </div>
        ) : !session ? (
          <div className="mx-auto mt-10 max-w-md rounded-3xl border border-white/14 bg-[#111111] p-7 shadow-glass sm:p-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1DB954]/20 text-[#1ED760]">
              <ShieldCheck size={24} />
            </div>
            <h2 className="mt-4 font-display text-2xl font-bold tracking-[-0.02em]">
              Masuk Admin
            </h2>
            <p className="mt-1.5 text-sm text-white/65">
              Login menggunakan akun Supabase Admin untuk melihat pesanan dan bukti transfer QRIS.
            </p>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-email"
                  className="mb-1.5 block font-display text-[11px] font-semibold uppercase tracking-[0.12em] text-white/65"
                >
                  Email Admin
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@ruangtuang.com"
                  className="w-full rounded-2xl border border-white/12 bg-black/50 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#1DB954] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-1.5 block font-display text-[11px] font-semibold uppercase tracking-[0.12em] text-white/65"
                >
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-2xl border border-white/12 bg-black/50 px-4 py-3 text-sm text-white placeholder:text-white/35 focus:border-[#1DB954] focus:outline-none"
                />
              </div>

              {authError && (
                <p className="rounded-2xl border border-red-400/35 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={signingIn}
                className="focus-brand w-full rounded-full bg-[#1DB954] px-5 py-3 font-display text-xs font-bold uppercase tracking-[0.08em] text-[#07110A] transition-colors hover:bg-[#1ED760] disabled:opacity-60"
              >
                {signingIn ? 'Memverifikasi...' : 'Masuk ke Panel Admin'}
              </button>
            </form>

            <div className="mt-6 rounded-2xl border border-white/10 bg-black/40 p-4 text-[11px] leading-relaxed text-white/55">
              <strong className="text-white/80">Catatan Setup Pertama:</strong> Buat akun admin di
              Supabase Dashboard → Authentication → Users, lalu beri `app_metadata`:{' '}
              <code className="text-[#5CEB8B]">{'{"role":"admin"}'}</code> agar dapat mengakses tabel
              pesanan sesuai kebijakan RLS.
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Stat Row */}
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <div className="rounded-3xl bg-white p-5 text-[#07110A]">
                <p className="text-xs font-medium text-[#3F4A42]">Total Pesanan</p>
                <p className="mt-1 font-display text-3xl font-bold tabular-nums">{orders.length}</p>
              </div>
              <div className="glass-panel rounded-3xl p-5">
                <p className="text-xs font-medium text-amber-200/80">Menunggu Verifikasi</p>
                <p className="mt-1 font-display text-3xl font-bold text-amber-200 tabular-nums">
                  {pendingCount}
                </p>
              </div>
              <div className="rounded-3xl bg-[#1DB954] p-5 text-[#07110A]">
                <p className="text-xs font-semibold text-[#072612]">Lunas / Disetujui</p>
                <p className="mt-1 font-display text-3xl font-bold tabular-nums">{approvedCount}</p>
              </div>
              <div className="brand-glow-card rounded-3xl border border-[#1DB954]/30 p-5">
                <p className="text-xs font-medium text-white/70">Omzet Terverifikasi</p>
                <p className="mt-1 font-display text-2xl font-bold text-[#5CEB8B] tabular-nums sm:text-3xl">
                  {formatIDR(totalRevenue)}
                </p>
              </div>
            </div>

            {/* Filter & Reload Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'all', label: 'Semua' },
                  { id: 'pending', label: 'Pending' },
                  { id: 'approved', label: 'Disetujui' },
                  { id: 'rejected', label: 'Ditolak' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`focus-brand rounded-full border px-4 py-1.5 font-display text-xs font-semibold uppercase tracking-[0.08em] transition-colors ${
                      filter === tab.id
                        ? 'border-white bg-white text-[#07110A]'
                        : 'border-white/15 bg-white/5 text-white/75 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={loadOrders}
                disabled={loadingOrders}
                className="focus-brand inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 font-display text-xs font-semibold text-white/85 hover:bg-white/15"
              >
                <RefreshCw size={13} className={loadingOrders ? 'animate-spin' : ''} />
                Muat Ulang
              </button>
            </div>

            {ordersError && (
              <div className="rounded-2xl border border-red-400/35 bg-red-500/10 p-4 text-sm text-red-200">
                {ordersError}
              </div>
            )}

            {/* Orders List */}
            {filteredOrders.length === 0 ? (
              <div className="rounded-3xl border border-white/10 bg-[#111111] p-12 text-center text-white/55">
                {loadingOrders ? 'Memuat daftar pesanan...' : 'Belum ada pesanan di kategori ini.'}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => {
                  const badge = STATUS_BADGES[order.status] || STATUS_BADGES.pending
                  const BadgeIcon = badge.icon
                  const createdLabel = new Intl.DateTimeFormat('id-ID', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  }).format(new Date(order.created_at))

                  return (
                    <div
                      key={order.id}
                      className="flex flex-col gap-5 rounded-3xl border border-white/12 bg-[#111111] p-5 md:flex-row md:items-center md:justify-between"
                    >
                      <div className="flex items-start gap-4">
                        <button
                          type="button"
                          onClick={() => setProofModal(order)}
                          className="focus-brand group relative h-24 w-20 shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-black"
                          title="Lihat bukti bayar ukuran penuh"
                        >
                          <img
                            src={order.proof_url}
                            alt={`Bukti bayar ${order.order_code}`}
                            className="h-full w-full object-cover transition-transform group-hover:scale-105"
                          />
                          <span className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition-opacity group-hover:opacity-100">
                            <Eye size={16} />
                          </span>
                        </button>

                        <div className="min-w-0 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-display text-sm font-bold text-white tabular-nums">
                              #{order.order_code}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] ${badge.cls}`}
                            >
                              <BadgeIcon size={11} />
                              {badge.label}
                            </span>
                          </div>

                          <p className="font-display text-base font-bold text-white">
                            {order.sender_name}{' '}
                            <span className="font-normal text-white/45">→</span>{' '}
                            <span className="text-[#5CEB8B]">{order.recipient_name}</span>
                          </p>

                          <p className="text-xs text-white/60 tabular-nums">
                            {formatIDR(order.amount)} • {order.payment_method} • {createdLabel}
                            {order.buyer_contact ? ` • WA: ${order.buyer_contact}` : ''}
                          </p>

                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            {order.status === 'approved' ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleCopy(order.card_slug)}
                                  className="focus-brand inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold text-white/85 hover:bg-white/15"
                                >
                                  {copiedSlug === order.card_slug ? (
                                    <Check size={12} className="text-[#1ED760]" />
                                  ) : (
                                    <Copy size={12} />
                                  )}
                                  {copiedSlug === order.card_slug ? 'Tersalin' : 'Salin Link'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setQrModalOrder(order)}
                                  className="focus-brand inline-flex items-center gap-1 rounded-full border border-[#1DB954]/45 bg-[#1DB954]/12 px-3 py-1 text-[11px] font-semibold text-[#5CEB8B] hover:bg-[#1DB954] hover:text-[#07110A]"
                                >
                                  <QrCode size={12} />
                                  QR Love
                                </button>
                                <a
                                  href={getShareUrl(order.card_slug)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="focus-brand inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold text-white/85 hover:bg-white/15"
                                >
                                  <ExternalLink size={12} />
                                  Buka Kartu
                                </a>
                                <a
                                  href={`https://wa.me/${formatWaNumber(order.buyer_contact)}?text=${encodeURIComponent(
                                    `Halo kak! Pembayaran Ruang Tuang #${order.order_code} sudah kami konfirmasi lunas.\n\nIni link kartu ucapan spesial untuk ${order.recipient_name}:\n${getShareUrl(order.card_slug)}\n\nTerima kasih sudah memesan di Ruang Tuang!`
                                  )}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="focus-brand inline-flex items-center gap-1 rounded-full bg-[#1DB954] px-3 py-1 text-[11px] font-bold text-[#07110A] hover:bg-[#1ED760]"
                                >
                                  Kirim Link WA
                                </a>
                              </>
                            ) : (
                              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] text-white/50">
                                Link &amp; QR masih terkunci — klik Setujui untuk mengaktifkan
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Admin Decision Buttons */}
                      <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-4 md:border-t-0 md:pt-0">
                        {order.status !== 'approved' && (
                          <button
                            type="button"
                            onClick={() => handleStatus(order, 'approved')}
                            className="focus-brand inline-flex items-center gap-1.5 rounded-full bg-[#1DB954] px-4 py-2 font-display text-xs font-bold uppercase tracking-[0.06em] text-[#07110A] hover:bg-[#1ED760]"
                          >
                            <Check size={14} />
                            Setujui &amp; Aktifkan
                          </button>
                        )}
                        {order.status !== 'rejected' && (
                          <button
                            type="button"
                            onClick={() => handleStatus(order, 'rejected')}
                            className="focus-brand inline-flex items-center gap-1.5 rounded-full border border-red-400/40 bg-red-500/12 px-4 py-2 font-display text-xs font-semibold text-red-200 hover:bg-red-500/25"
                          >
                            <X size={14} />
                            Tolak
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDelete(order)}
                          aria-label={`Hapus pesanan ${order.order_code}`}
                          className="focus-brand flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/60 hover:border-red-400/40 hover:text-red-300"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Proof Zoom Modal */}
      <AnimatePresence>
        {proofModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setProofModal(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-white/15 bg-[#111111] p-5"
            >
              <button
                type="button"
                onClick={() => setProofModal(null)}
                aria-label="Tutup bukti bayar"
                className="focus-brand absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/70 text-white"
              >
                <X size={16} />
              </button>
              <p className="mb-3 font-display text-sm font-bold text-white">
                Bukti Bayar #{proofModal.order_code} ({proofModal.sender_name})
              </p>
              <img
                src={proofModal.proof_url}
                alt="Bukti pembayaran ukuran penuh"
                className="h-auto max-h-[72vh] w-full rounded-2xl object-contain bg-black"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Love QR Modal */}
      <AnimatePresence>
        {qrModalOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setQrModalOrder(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-sm rounded-3xl border border-white/15 bg-[#111111] p-6 text-center"
            >
              <button
                type="button"
                onClick={() => setQrModalOrder(null)}
                aria-label="Tutup QR Love"
                className="focus-brand absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white"
              >
                <X size={15} />
              </button>
              <h3 className="mb-4 font-display text-base font-bold text-white">
                QR Love #{qrModalOrder.order_code}
              </h3>
              <LoveQRCode
                url={getShareUrl(qrModalOrder.card_slug)}
                recipient={qrModalOrder.recipient_name}
                sender={qrModalOrder.sender_name}
                playlistTitle="Our Story"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
