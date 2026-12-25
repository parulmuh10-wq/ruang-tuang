import React, { useState, useMemo, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X,
  Check,
  Copy,
  MessageCircle,
  ExternalLink,
  Upload,
  Trash2,
  Download,
  Sparkles,
  Loader2,
  QrCode,
  Heart,
  AlertCircle,
  Clock,
  Search,
  Lock,
  XCircle,
} from 'lucide-react'
import PillButton from './ui/PillButton'
import LoveQRCode from './LoveQRCode'
import { WHATSAPP_ADMIN_NUMBER } from '../data/templates'
import { formatIDR } from '../utils/shareLink'
import {
  FIXED_PRICE_IDR,
  MAX_PROOF_BYTES,
  isSupabaseConfigured,
  uploadProofToCloud,
  saveCardToCloud,
  createOrderInCloud,
  fetchOrderStatusByCode,
} from '../utils/supabaseClient'

function formatWaDisplay(raw = '') {
  const digits = String(raw).replace(/[^0-9]/g, '')
  if (!digits) return ''
  const local = digits.startsWith('62') ? `0${digits.slice(2)}` : digits
  return local.replace(/(\d{4})(?=\d)/g, '$1-').replace(/-$/, '')
}

function buildAdminWaConfirmUrl({ orderCode, sender, recipient, buyerContact, proofUrl }) {
  const cleanCode = String(orderCode || '-').trim().replace(/^#/, '') || '-'
  const lines = [
    'Halo Admin tertaut! Saya sudah membayar Rp 15.000 via QRIS THE PHATURAS dan mengunggah bukti pembayaran.',
    `• Kode Pesanan: #${cleanCode}`,
    `• Pengirim → Penerima: ${sender || '-'} → ${recipient || '-'}`,
    buyerContact ? `• No. WA Pemesan: ${buyerContact}` : null,
    proofUrl ? `• Link Bukti Bayar: ${proofUrl}` : null,
    'Mohon bantu konfirmasi agar Link & QR Love saya aktif ya!',
  ].filter(Boolean)
  return `https://wa.me/${WHATSAPP_ADMIN_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`
}

export default function CheckoutModal({
  isOpen,
  onClose,
  template,
  cardData,
  initialTab = 'qris',
}) {
  const [view, setView] = useState(initialTab) // 'qris' | 'submitted' | 'check'
  const [buyerContact, setBuyerContact] = useState('')
  const [proofFile, setProofFile] = useState(null)
  const [proofPreview, setProofPreview] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const [submittedOrderCode, setSubmittedOrderCode] = useState('')
  const [submittedProofUrl, setSubmittedProofUrl] = useState('')
  const [waPopupBlocked, setWaPopupBlocked] = useState(false)
  const [copiedCode, setCopiedCode] = useState(false)

  // Order status check state
  const [lookupInput, setLookupInput] = useState(() => {
    try {
      return localStorage.getItem('rt_last_order_code') || ''
    } catch {
      return ''
    }
  })
  const [lookupLoading, setLookupLoading] = useState(false)
  const [lookupError, setLookupError] = useState('')
  const [lookupResult, setLookupResult] = useState(null)
  const [shareTab, setShareTab] = useState('qr')
  const [copiedLink, setCopiedLink] = useState(false)

  const proofInputRef = useRef(null)
  const adminWaDisplay = useMemo(() => formatWaDisplay(WHATSAPP_ADMIN_NUMBER), [])

  useEffect(() => {
    if (isOpen) {
      setView(initialTab)
      setSubmitError('')
      setLookupError('')
      setWaPopupBlocked(false)
    }
  }, [isOpen, initialTab])

  const handleClose = () => {
    setSubmitError('')
    setLookupError('')
    setCopiedCode(false)
    setCopiedLink(false)
    onClose()
  }

  const handleSelectProof = (file) => {
    setSubmitError('')
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setSubmitError('Bukti bayar harus berupa gambar (JPG, PNG, atau WebP).')
      return
    }
    if (file.size > MAX_PROOF_BYTES) {
      setSubmitError('Ukuran file bukti bayar maksimal 5 MB.')
      return
    }
    if (proofPreview) URL.revokeObjectURL(proofPreview)
    setProofFile(file)
    setProofPreview(URL.createObjectURL(file))
  }

  const handleClearProof = () => {
    if (proofPreview) URL.revokeObjectURL(proofPreview)
    setProofFile(null)
    setProofPreview('')
  }

  const handleConfirmOrder = async () => {
    setSubmitError('')

    if (!proofFile) {
      setSubmitError('Unggah bukti pembayaran QRIS terlebih dahulu sebelum melanjutkan.')
      return
    }

    const hasLocalBlobAudio =
      (cardData.customMusicUrl && cardData.customMusicUrl.startsWith('blob:')) ||
      (Array.isArray(cardData.extra?.tracks) &&
        cardData.extra.tracks.some((tr) => tr.customAudioUrl?.startsWith('blob:')))

    if (hasLocalBlobAudio) {
      setSubmitError(
        'Ada file audio lokal yang belum selesai diunggah ke cloud. Silakan unggah ulang di Studio.'
      )
      return
    }

    if (!isSupabaseConfigured) {
      setSubmitError('Server Supabase belum terkonfigurasi.')
      return
    }

    setIsSubmitting(true)
    try {
      // 1. Upload proof image to Supabase Storage (proofs/)
      const proofUrl = await uploadProofToCloud(proofFile)

      // 2. Save unpublished card (is_published = false — locked until admin confirms!)
      const { slug } = await saveCardToCloud(cardData, template.id)

      // 3. Record order (status: pending) + non-sensitive order_lookup (card_slug: null)
      const { orderCode } = await createOrderInCloud({
        cardSlug: slug,
        senderName: cardData.sender,
        recipientName: cardData.recipient,
        buyerContact: buyerContact.trim(),
        proofUrl,
      })

      setSubmittedOrderCode(orderCode)
      setSubmittedProofUrl(proofUrl)
      setLookupInput(orderCode)
      try {
        localStorage.setItem('rt_last_order_code', orderCode)
      } catch {
        // ignore
      }
      setLookupResult({ orderCode, status: 'pending', cardSlug: null, shareUrl: null })
      handleClearProof()
      setView('submitted')

      const waUrl = buildAdminWaConfirmUrl({
        orderCode,
        sender: cardData.sender,
        recipient: cardData.recipient,
        buyerContact: buyerContact.trim(),
        proofUrl,
      })
      const waWin = window.open(waUrl, '_blank', 'noopener,noreferrer')
      setWaPopupBlocked(!waWin)
    } catch (err) {
      setSubmitError(err.message || 'Gagal mengirim pesanan. Coba beberapa saat lagi.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCheckStatus = async (codeOverride) => {
    const targetCode = codeOverride ?? lookupInput
    setLookupError('')
    setLookupResult(null)
    setLookupLoading(true)
    try {
      const res = await fetchOrderStatusByCode(targetCode)
      if (!res) {
        setLookupError('Kode pesanan tidak ditemukan. Periksa kembali kode #RT-XXXXXX milikmu.')
      } else {
        setLookupResult(res)
      }
    } catch (err) {
      setLookupError(err.message || 'Gagal memeriksa status pesanan.')
    } finally {
      setLookupLoading(false)
    }
  }

  const handleCopyCode = async () => {
    if (!submittedOrderCode) return
    try {
      await navigator.clipboard.writeText(submittedOrderCode)
      setCopiedCode(true)
      setTimeout(() => setCopiedCode(false), 2000)
    } catch {
      // ignore
    }
  }

  const handleCopyShareLink = async () => {
    if (!lookupResult?.shareUrl) return
    try {
      await navigator.clipboard.writeText(lookupResult.shareUrl)
      setCopiedLink(true)
      setTimeout(() => setCopiedLink(false), 2000)
    } catch {
      // ignore
    }
  }

  const waAdminConfirmUrl = useMemo(() => {
    const activeCode =
      view === 'check'
        ? lookupResult?.orderCode || lookupInput.trim().toUpperCase()
        : submittedOrderCode || lookupInput.trim().toUpperCase()
    const matchingProof =
      activeCode && activeCode === submittedOrderCode ? submittedProofUrl : ''
    return buildAdminWaConfirmUrl({
      orderCode: activeCode || '-',
      sender: cardData.sender,
      recipient: cardData.recipient,
      buyerContact: buyerContact.trim(),
      proofUrl: matchingProof,
    })
  }, [view, lookupResult, lookupInput, submittedOrderCode, submittedProofUrl, cardData, buyerContact])

  const shareToWhatsAppUrl = lookupResult?.shareUrl
    ? `https://wa.me/?text=${encodeURIComponent(
        `Hai ${lookupResult.cardMeta?.recipient || ''}, ada playlist spesial dari ${
          lookupResult.cardMeta?.sender || 'aku'
        } buat kamu. Buka pelan-pelan ya:\n${lookupResult.shareUrl}`
      )}`
    : '#'

  return (
    <AnimatePresence>
      {isOpen && template && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={handleClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="checkout-modal-title"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass-dark relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-rosegold-start/25 p-6 text-cream-main shadow-glass sm:p-8"
          >
            <button
              type="button"
              onClick={handleClose}
              aria-label="Tutup modal checkout"
              className="focus-brand absolute right-5 top-5 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-rosegold-start/25 bg-white/10 text-cream-main hover:bg-rosegold-start/20"
            >
              <X size={16} />
            </button>

            {/* Top Mode Switcher: Bayar QRIS | Cek Status Pesanan */}
            {view !== 'submitted' && (
              <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-2xl bg-maroon-deep/75 p-1 pr-12">
                <button
                  type="button"
                  onClick={() => setView('qris')}
                  className={`focus-brand rounded-xl py-2 font-display text-[11px] font-bold uppercase tracking-[0.06em] transition-colors ${
                    view === 'qris'
                      ? 'bg-rosegold-gradient text-maroon-deep'
                      : 'text-cream-soft hover:text-cream-main'
                  }`}
                >
                  Bayar QRIS
                </button>
                <button
                  type="button"
                  onClick={() => setView('check')}
                  className={`focus-brand rounded-xl py-2 font-display text-[11px] font-bold uppercase tracking-[0.06em] transition-colors ${
                    view === 'check'
                      ? 'bg-rosegold-gradient text-maroon-deep'
                      : 'text-cream-soft hover:text-cream-main'
                  }`}
                >
                  Cek Status
                </button>
              </div>
            )}

            {/* VIEW 1: QRIS PAYMENT FORM */}
            {view === 'qris' && (
              <>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-rosegold-start/30 bg-rosegold-start/15 px-3 py-1 font-display text-[10px] font-bold uppercase tracking-[0.12em] text-rosegold-end">
                  <Sparkles size={11} />
                  Pembayaran Eksklusif QRIS
                </span>

                <h3
                  id="checkout-modal-title"
                  className="mt-3 pr-8 font-display text-2xl font-bold uppercase tracking-[-0.02em] sm:text-3xl"
                >
                  Bayar {formatIDR(FIXED_PRICE_IDR)} via QRIS
                </h3>
                <p className="mt-1.5 text-sm text-cream-soft">
                  Scan QRIS di bawah lalu unggah bukti bayar.{' '}
                  <strong className="text-cream-main">Link &amp; QR Love</strong> akan otomatis
                  terbuka setelah pembayaran dikonfirmasi oleh admin.
                </p>

                {/* QRIS Card */}
                <div className="mt-5 flex flex-col items-center rounded-3xl border border-rosegold-start/30 bg-white p-4 text-center text-maroon-deep">
                  <img
                    src="./images/qris-the-phaturas.jpg"
                    alt="QRIS THE PHATURAS NMID ID1026641005958"
                    className="max-h-[320px] w-auto rounded-2xl object-contain"
                  />
                  <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                    <span className="rounded-full bg-maroon-deep px-3 py-1 font-display text-[11px] font-bold text-rosegold-end tabular-nums">
                      Total: {formatIDR(FIXED_PRICE_IDR)}
                    </span>
                    <a
                      href="./images/qris-the-phaturas.jpg"
                      download="QRIS-THE-PHATURAS.jpg"
                      className="inline-flex items-center gap-1.5 rounded-full border border-maroon-deep/20 bg-[#FFF2F0] px-3 py-1 font-display text-[11px] font-bold text-maroon-deep hover:bg-rosegold-gradient"
                    >
                      <Download size={12} />
                      Simpan QRIS
                    </a>
                  </div>
                </div>

                {/* Buyer WhatsApp (Optional) */}
                <div className="mt-4">
                  <label
                    htmlFor="buyer-contact"
                    className="mb-1.5 block font-display text-[11px] font-semibold uppercase tracking-[0.12em] text-cream-soft"
                  >
                    No. WhatsApp Pemesan (Opsional)
                  </label>
                  <input
                    id="buyer-contact"
                    type="text"
                    value={buyerContact}
                    onChange={(e) => setBuyerContact(e.target.value)}
                    placeholder="Contoh: 081234567890"
                    className="w-full rounded-2xl border border-rosegold-start/25 bg-maroon-deep/75 px-4 py-2.5 text-sm text-cream-main placeholder:text-cream-soft/35 focus:border-rosegold-start focus:outline-none"
                  />
                </div>

                {/* Upload Payment Proof (Required) */}
                <div className="mt-4">
                  <span className="mb-1.5 block font-display text-[11px] font-semibold uppercase tracking-[0.12em] text-cream-soft">
                    Upload Bukti Pembayaran <span className="text-rosegold-end">*</span>
                  </span>
                  <input
                    ref={proofInputRef}
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={(e) => {
                      handleSelectProof(e.target.files?.[0])
                      e.target.value = ''
                    }}
                  />

                  {!proofPreview ? (
                    <button
                      type="button"
                      onClick={() => proofInputRef.current?.click()}
                      className="focus-brand flex w-full flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-rosegold-start/45 bg-maroon-deep/55 p-5 text-center transition-colors hover:border-rosegold-end hover:bg-rosegold-start/10"
                    >
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-rosegold-start/15 text-rosegold-end">
                        <Upload size={18} />
                      </span>
                      <span className="text-sm font-semibold text-cream-main">
                        Pilih screenshot bukti bayar QRIS
                      </span>
                      <span className="text-[11px] text-cream-soft/65">
                        JPG, PNG, atau WebP • maksimal 5 MB
                      </span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-3 rounded-2xl border border-rosegold-start/45 bg-rosegold-start/12 p-3">
                      <img
                        src={proofPreview}
                        alt="Pratinjau bukti bayar"
                        className="h-16 w-16 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-cream-main">
                          {proofFile?.name}
                        </p>
                        <p className="text-[11px] text-rosegold-end">
                          Siap dikirim untuk diverifikasi admin
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleClearProof}
                        aria-label="Hapus bukti bayar"
                        className="focus-brand flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 text-white hover:bg-red-500/30"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>

                {submitError && (
                  <p className="mt-4 flex items-start gap-2 rounded-2xl border border-red-400/35 bg-red-500/10 p-3 text-xs text-red-200">
                    <AlertCircle size={15} className="mt-0.5 shrink-0" />
                    <span>{submitError}</span>
                  </p>
                )}

                <div className="mt-6 flex flex-col gap-2.5">
                  <PillButton
                    variant="rosegold"
                    size="lg"
                    disabled={isSubmitting}
                    onClick={handleConfirmOrder}
                    className="w-full"
                  >
                    {isSubmitting ? (
                      <span className="inline-flex items-center gap-2">
                        <Loader2 size={15} className="animate-spin" />
                        Mengirim Bukti &amp; Membuka WA...
                      </span>
                    ) : (
                      'Kirim Bukti & Konfirmasi ke WA'
                    )}
                  </PillButton>
                  <p className="text-center text-[11px] text-white/45">
                    Hanya menerima QRIS (tanpa transfer bank). Konfirmasi pesanan langsung diteruskan ke WhatsApp Admin ({adminWaDisplay}).
                  </p>
                </div>
              </>
            )}

            {/* VIEW 2: SUBMITTED & LOCKED (NO LINK OR QR YET!) */}
            {view === 'submitted' && (
              <div className="text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-amber-400/40 bg-amber-500/15 text-amber-200">
                  <Clock size={26} />
                </div>

                <h3
                  id="checkout-modal-title"
                  className="mt-4 font-display text-2xl font-bold uppercase tracking-[-0.02em] sm:text-3xl"
                >
                  {waPopupBlocked
                    ? '1 Langkah Lagi: Kirim ke WA Admin'
                    : 'Menunggu Konfirmasi Admin'}
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-white/70">
                  {waPopupBlocked ? (
                    <>
                      Bukti pembayaran sudah masuk ke sistem, namun browser HP menahan tab otomatis.{' '}
                      <strong className="text-cream-main">
                        Ketuk tombol di bawah untuk mengirim pesan konfirmasi ke WhatsApp{' '}
                        {adminWaDisplay}
                      </strong>{' '}
                      agar pesanan segera diproses.
                    </>
                  ) : (
                    <>
                      Bukti pembayaran QRIS kamu sudah terkirim! Demi keamanan,{' '}
                      <strong className="text-cream-main">Link &amp; QR Love masih terkunci</strong> dan
                      baru bisa dibuka setelah pembayaran dikonfirmasi admin.
                    </>
                  )}
                </p>

                {/* Order Code Box */}
                <div className="mt-5 rounded-2xl border border-rosegold-start/20 bg-maroon-deep/75 p-4">
                  <p className="font-display text-[10px] font-bold uppercase tracking-[0.14em] text-cream-soft/75">
                    Simpan Kode Pesanan Kamu
                  </p>
                  <div className="mt-2 flex items-center justify-center gap-2.5">
                    <span className="font-display text-2xl font-bold tracking-[0.06em] text-rosegold-end tabular-nums">
                      {submittedOrderCode}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="focus-brand inline-flex items-center gap-1 rounded-full border border-rosegold-start/25 bg-white/10 px-3 py-1.5 text-[11px] font-bold text-cream-main hover:bg-white/20"
                    >
                      {copiedCode ? <Check size={12} className="text-rosegold-end" /> : <Copy size={12} />}
                      {copiedCode ? 'Tersalin' : 'Salin'}
                    </button>
                  </div>
                </div>

                {/* Locked Preview Indicator */}
                <div className="mt-4 flex items-center justify-center gap-2 rounded-2xl border border-dashed border-rosegold-start/25 bg-white/[0.04] px-4 py-3 text-xs text-cream-soft/75">
                  <Lock size={14} className="shrink-0 text-amber-200" />
                  <span>Link &amp; QR Code bentuk Love terkunci sampai status: Disetujui</span>
                </div>

                <div className="mt-6 flex flex-col gap-2.5">
                  <p className="text-xs text-cream-soft/75">
                    {waPopupBlocked
                      ? `Browser menahan tab otomatis — klik tombol di bawah untuk kirim konfirmasi ke WhatsApp Admin (${adminWaDisplay}).`
                      : `Tab konfirmasi WhatsApp Admin (${adminWaDisplay}) sudah dibuka. Jika belum muncul, klik tombol di bawah:`}
                  </p>
                  <a
                    href={waAdminConfirmUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="focus-brand bg-rosegold-gradient inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 font-display text-xs font-extrabold uppercase tracking-[0.08em] text-maroon-deep shadow hover:brightness-105"
                  >
                    <MessageCircle size={16} />
                    Kirim Konfirmasi ke WA ({adminWaDisplay})
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setView('check')
                      handleCheckStatus(submittedOrderCode)
                    }}
                    className="focus-brand inline-flex w-full items-center justify-center gap-2 rounded-full border border-rosegold-start/25 bg-white/10 px-5 py-3 font-display text-xs font-bold uppercase tracking-[0.08em] text-cream-main hover:bg-white/20"
                  >
                    <Search size={14} />
                    Cek Status Pesanan Sekarang
                  </button>
                </div>
              </div>
            )}

            {/* VIEW 3: CHECK ORDER STATUS -> UNLOCK LINK & LOVE QR ONLY WHEN APPROVED */}
            {view === 'check' && (
              <>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-rosegold-start/30 bg-rosegold-start/15 px-3 py-1 font-display text-[10px] font-bold uppercase tracking-[0.12em] text-rosegold-end">
                  <Search size={11} />
                  Cek Status Pesanan
                </span>

                <h3
                  id="checkout-modal-title"
                  className="mt-3 font-display text-2xl font-bold uppercase tracking-[-0.02em]"
                >
                  Ambil Link &amp; QR Love
                </h3>
                <p className="mt-1.5 text-sm text-cream-soft">
                  Masukkan kode pesanan (contoh: <span className="text-cream-main">RT-A1B2C3</span>).
                  Link &amp; QR Love otomatis muncul setelah admin menyetujui pembayaranmu.
                </p>

                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    handleCheckStatus()
                  }}
                  className="mt-5 flex gap-2"
                >
                  <input
                    type="text"
                    value={lookupInput}
                    onChange={(e) => setLookupInput(e.target.value)}
                    placeholder="RT-XXXXXX"
                    aria-label="Kode pesanan"
                    className="min-w-0 flex-1 rounded-2xl border border-rosegold-start/25 bg-maroon-deep/75 px-4 py-3 font-display text-sm uppercase tracking-[0.08em] text-cream-main placeholder:normal-case placeholder:text-cream-soft/35 focus:border-rosegold-start focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={lookupLoading || !lookupInput.trim()}
                    className="focus-brand bg-rosegold-gradient inline-flex shrink-0 items-center gap-1.5 rounded-2xl px-5 font-display text-xs font-bold uppercase tracking-[0.08em] text-maroon-deep hover:brightness-105 disabled:opacity-50"
                  >
                    {lookupLoading ? <Loader2 size={14} className="animate-spin" /> : 'Cek'}
                  </button>
                </form>

                {lookupError && (
                  <p className="mt-4 flex items-start gap-2 rounded-2xl border border-red-400/35 bg-red-500/10 p-3 text-xs text-red-200">
                    <AlertCircle size={15} className="mt-0.5 shrink-0" />
                    <span>{lookupError}</span>
                  </p>
                )}

                {lookupResult && lookupResult.status === 'pending' && (
                  <div className="mt-5 rounded-3xl border border-amber-400/35 bg-amber-500/10 p-5 text-center">
                    <Lock size={24} className="mx-auto text-amber-200" />
                    <p className="mt-2 font-display text-base font-bold text-amber-100">
                      #{lookupResult.orderCode} Masih Menunggu Konfirmasi
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-amber-100/80">
                      Admin belum mengonfirmasi pembayaranmu. Link &amp; QR Love masih terkunci
                      sampai status disetujui.
                    </p>
                    <a
                      href={waAdminConfirmUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-2 text-xs font-semibold text-white hover:bg-white/25"
                    >
                      <MessageCircle size={14} />
                      Konfirmasi via WA ({adminWaDisplay})
                    </a>
                  </div>
                )}

                {lookupResult && lookupResult.status === 'rejected' && (
                  <div className="mt-5 rounded-3xl border border-red-400/35 bg-red-500/10 p-5 text-center">
                    <XCircle size={24} className="mx-auto text-red-300" />
                    <p className="mt-2 font-display text-base font-bold text-red-100">
                      #{lookupResult.orderCode} Belum Dapat Disetujui
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-red-100/80">
                      Bukti pembayaran tidak valid atau nominal belum sesuai Rp 15.000. Silakan
                      hubungi admin melalui WhatsApp untuk bantuan.
                    </p>
                    <a
                      href={waAdminConfirmUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-2 text-xs font-semibold text-white hover:bg-white/25"
                    >
                      <MessageCircle size={14} />
                      Hubungi WA Admin ({adminWaDisplay})
                    </a>
                  </div>
                )}

                {lookupResult && lookupResult.status === 'approved' && lookupResult.shareUrl && (
                  <div className="mt-5">
                    <div className="mb-4 flex items-center gap-2 rounded-2xl border border-rosegold-start/40 bg-rosegold-start/15 px-4 py-3 text-xs font-semibold text-rosegold-end">
                      <Check size={15} className="shrink-0 text-rosegold-end" />
                      <span>
                        Pembayaran #{lookupResult.orderCode} telah dikonfirmasi! Link &amp; QR Love
                        sudah aktif.
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-maroon-deep/75 p-1">
                      <button
                        type="button"
                        onClick={() => setShareTab('qr')}
                        className={`focus-brand inline-flex items-center justify-center gap-1.5 rounded-xl py-2 font-display text-xs font-bold uppercase tracking-[0.06em] ${
                          shareTab === 'qr'
                            ? 'bg-rosegold-gradient text-maroon-deep'
                            : 'text-cream-soft hover:text-cream-main'
                        }`}
                      >
                        <Heart size={13} fill={shareTab === 'qr' ? 'currentColor' : 'none'} />
                        QR Love
                      </button>
                      <button
                        type="button"
                        onClick={() => setShareTab('link')}
                        className={`focus-brand inline-flex items-center justify-center gap-1.5 rounded-xl py-2 font-display text-xs font-bold uppercase tracking-[0.06em] ${
                          shareTab === 'link'
                            ? 'bg-rosegold-gradient text-maroon-deep'
                            : 'text-cream-soft hover:text-cream-main'
                        }`}
                      >
                        <QrCode size={13} />
                        Link Pendek
                      </button>
                    </div>

                    {shareTab === 'qr' ? (
                      <div className="mt-5 flex justify-center">
                        <LoveQRCode
                          url={lookupResult.shareUrl}
                          recipient={lookupResult.cardMeta?.recipient || cardData.recipient || 'Kamu'}
                          sender={lookupResult.cardMeta?.sender || cardData.sender || 'Aku'}
                          playlistTitle={lookupResult.cardMeta?.playlistTitle || 'Our Story'}
                        />
                      </div>
                    ) : (
                      <div className="mt-5 rounded-2xl border border-rosegold-start/20 bg-maroon-deep/75 p-4">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            readOnly
                            value={lookupResult.shareUrl}
                            aria-label="Link unik kartu ucapan"
                            className="min-w-0 flex-1 rounded-xl border border-rosegold-start/15 bg-white/5 px-3 py-2.5 text-xs text-cream-main focus:outline-none"
                          />
                          <button
                            type="button"
                            onClick={handleCopyShareLink}
                            className="focus-brand bg-rosegold-gradient inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2.5 font-display text-xs font-bold uppercase tracking-[0.06em] text-maroon-deep hover:brightness-105"
                          >
                            {copiedLink ? <Check size={14} /> : <Copy size={14} />}
                            {copiedLink ? 'Tersalin' : 'Salin'}
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <a
                        href={lookupResult.shareUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="focus-brand bg-rosegold-gradient inline-flex items-center justify-center gap-2 rounded-full px-4 py-3 font-display text-xs font-bold uppercase tracking-[0.06em] text-maroon-deep hover:brightness-105"
                      >
                        <ExternalLink size={14} />
                        Buka Kartu
                      </a>
                      <a
                        href={shareToWhatsAppUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="focus-brand inline-flex items-center justify-center gap-2 rounded-full border border-rosegold-start/30 bg-white/10 px-4 py-3 font-display text-xs font-bold uppercase tracking-[0.06em] text-cream-main hover:bg-rosegold-start/15"
                      >
                        <MessageCircle size={14} />
                        Kirim ke Pasangan
                      </a>
                    </div>
                  </div>
                )}
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
