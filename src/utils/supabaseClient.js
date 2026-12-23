import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const MEDIA_BUCKET = 'ruang-tuang-media'
export const MAX_AUDIO_BYTES = 15 * 1024 * 1024 // 15 MB
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024 // 5 MB
export const MAX_PROOF_BYTES = 5 * 1024 * 1024 // 5 MB
export const FIXED_PRICE_IDR = 15000

export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey)

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabasePublishableKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null

function makeRandomId(len = 10) {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz0123456789'
  const bytes = new Uint8Array(len)
  crypto.getRandomValues(bytes)
  let out = ''
  for (let i = 0; i < len; i += 1) {
    out += alphabet[bytes[i] % alphabet.length]
  }
  return out
}

function getSafeExtension(file, fallback) {
  const parts = (file?.name || '').split('.')
  if (parts.length > 1) {
    const ext = parts.pop().toLowerCase().replace(/[^a-z0-9]/g, '')
    if (ext && ext.length <= 5) return ext
  }
  return fallback
}

export function generateCardSlug() {
  return `rt${makeRandomId(8)}`
}

export function generateOrderCode() {
  return `RT-${makeRandomId(6).toUpperCase()}`
}

export async function uploadAudioToCloud(file) {
  if (!supabase) throw new Error('Supabase belum terkonfigurasi.')
  if (file.size > MAX_AUDIO_BYTES) throw new Error('Ukuran file audio maksimal 15 MB.')

  const ext = getSafeExtension(file, 'mp3')
  const path = `audio/${Date.now().toString(36)}-${makeRandomId(8)}.${ext}`
  const contentType = file.type && file.type.startsWith('audio/') ? file.type : 'audio/mpeg'

  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, file, {
    cacheControl: '31536000',
    contentType,
    upsert: false,
  })
  if (error) throw new Error(error.message || 'Gagal mengunggah audio ke cloud.')

  const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path)
  return data.publicUrl
}

export async function uploadPhotoToCloud(file) {
  if (!supabase) throw new Error('Supabase belum terkonfigurasi.')
  if (file.size > MAX_PHOTO_BYTES) throw new Error('Ukuran foto maksimal 5 MB.')

  const ext = getSafeExtension(file, 'jpg')
  const path = `photos/${Date.now().toString(36)}-${makeRandomId(8)}.${ext}`
  const contentType = file.type && file.type.startsWith('image/') ? file.type : 'image/jpeg'

  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, file, {
    cacheControl: '31536000',
    contentType,
    upsert: false,
  })
  if (error) throw new Error(error.message || 'Gagal mengunggah foto ke cloud.')

  const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path)
  return data.publicUrl
}

export async function uploadProofToCloud(file) {
  if (!supabase) throw new Error('Supabase belum terkonfigurasi.')
  if (file.size > MAX_PROOF_BYTES) throw new Error('Ukuran bukti bayar maksimal 5 MB.')

  const ext = getSafeExtension(file, 'jpg')
  const path = `proofs/${Date.now().toString(36)}-${makeRandomId(8)}.${ext}`
  const contentType = file.type && file.type.startsWith('image/') ? file.type : 'image/jpeg'

  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, file, {
    cacheControl: '31536000',
    contentType,
    upsert: false,
  })
  if (error) throw new Error(error.message || 'Gagal mengunggah bukti pembayaran.')

  const { data } = supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path)
  return data.publicUrl
}

export async function saveCardToCloud(cardPayload, templateId) {
  if (!supabase) throw new Error('Supabase belum terkonfigurasi.')

  const slug = generateCardSlug()
  // Always inserted with is_published = false; ONLY admin approval unlocks public access.
  const { error } = await supabase.from('cards').insert({
    slug,
    template_id: templateId,
    payload: cardPayload,
    is_published: false,
  })
  if (error) throw new Error(error.message || 'Gagal menyimpan kartu ke server.')

  return { slug }
}

export async function createOrderInCloud({
  cardSlug,
  senderName,
  recipientName,
  buyerContact,
  proofUrl,
}) {
  if (!supabase) throw new Error('Supabase belum terkonfigurasi.')

  const orderCode = generateOrderCode()
  // Do NOT chain .select() — anon role intentionally cannot read private orders.
  const { error } = await supabase.from('orders').insert({
    order_code: orderCode,
    card_slug: cardSlug,
    sender_name: senderName || 'Pengirim',
    recipient_name: recipientName || 'Penerima',
    buyer_contact: buyerContact || '',
    amount: FIXED_PRICE_IDR,
    payment_method: 'QRIS',
    proof_url: proofUrl,
    status: 'pending',
  })
  if (error) throw new Error(error.message || 'Gagal mencatat pesanan.')

  // Non-sensitive status lookup row (card_slug stays NULL until admin approves).
  const { error: lookupErr } = await supabase.from('order_lookup').insert({
    order_code: orderCode,
    status: 'pending',
    card_slug: null,
  })
  if (lookupErr) throw new Error(lookupErr.message || 'Gagal membuat pelacak status pesanan.')

  return { orderCode }
}

export async function fetchOrderStatusByCode(rawCode) {
  if (!supabase) throw new Error('Supabase belum terkonfigurasi.')
  const cleaned = (rawCode || '').trim().toUpperCase().replace(/^#/, '')
  if (!/^RT-[A-Z0-9]{6}$/.test(cleaned)) {
    throw new Error('Format kode pesanan tidak valid (contoh: RT-A1B2C3).')
  }

  const { data, error } = await supabase
    .from('order_lookup')
    .select('order_code, status, card_slug, created_at')
    .eq('order_code', cleaned)
    .maybeSingle()

  if (error) throw new Error(error.message || 'Gagal mengecek status pesanan.')
  if (!data) return null

  let cardMeta = null
  if (data.status === 'approved' && data.card_slug) {
    const card = await fetchCardFromCloud(data.card_slug)
    if (card) {
      cardMeta = {
        sender: card.sender || 'Aku',
        recipient: card.recipient || 'Kamu',
        playlistTitle: card.extra?.playlistTitle || 'Our Story',
      }
    }
  }

  return {
    orderCode: data.order_code,
    status: data.status,
    cardSlug: data.status === 'approved' ? data.card_slug : null,
    shareUrl:
      data.status === 'approved' && data.card_slug
        ? `${window.location.origin}${window.location.pathname}#k=${data.card_slug}`
        : null,
    cardMeta,
  }
}

export async function fetchCardFromCloud(slug) {
  if (!supabase || !slug) return null

  const { data, error } = await supabase
    .from('cards')
    .select('slug, template_id, payload, created_at')
    .eq('slug', slug)
    .maybeSingle()

  if (error || !data) return null
  return {
    ...data.payload,
    templateId: data.template_id || data.payload?.templateId || 'our-soundtrack-spotify',
    slug: data.slug,
  }
}

// ---------- Admin Helpers (Supabase Auth + app_metadata.role = 'admin') ----------
export async function adminGetSession() {
  if (!supabase) return null
  const { data } = await supabase.auth.getSession()
  return data?.session || null
}

export async function adminSignIn(email, password) {
  if (!supabase) throw new Error('Supabase belum terkonfigurasi.')
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  })
  if (error) throw new Error(error.message || 'Email atau password salah.')
  return data.session
}

export async function adminSignOut() {
  if (!supabase) return
  await supabase.auth.signOut()
}

export async function adminListOrders() {
  if (!supabase) throw new Error('Supabase belum terkonfigurasi.')
  const { data, error } = await supabase
    .from('orders')
    .select('id, order_code, card_slug, sender_name, recipient_name, buyer_contact, amount, payment_method, proof_url, status, created_at')
    .order('created_at', { ascending: false })
  if (error) throw new Error(error.message || 'Gagal memuat pesanan.')
  return data || []
}

export async function adminUpdateOrderStatus(orderId, cardSlug, orderCode, status) {
  if (!supabase) throw new Error('Supabase belum terkonfigurasi.')
  const isApproved = status === 'approved'

  const { error: orderErr } = await supabase
    .from('orders')
    .update({ status })
    .eq('id', orderId)
  if (orderErr) throw new Error(orderErr.message || 'Gagal memperbarui status pesanan.')

  if (cardSlug) {
    const { error: cardErr } = await supabase
      .from('cards')
      .update({ is_published: isApproved })
      .eq('slug', cardSlug)
    if (cardErr) throw new Error(cardErr.message || 'Gagal memperbarui status publikasi kartu.')
  }

  if (orderCode) {
    const { error: lookupErr } = await supabase
      .from('order_lookup')
      .update({
        status,
        card_slug: isApproved ? cardSlug : null,
      })
      .eq('order_code', orderCode)
    if (lookupErr) throw new Error(lookupErr.message || 'Gagal memperbarui pelacak status.')
  }
}

export async function adminDeleteOrder(orderId, orderCode) {
  if (!supabase) throw new Error('Supabase belum terkonfigurasi.')
  const { error } = await supabase.from('orders').delete().eq('id', orderId)
  if (error) throw new Error(error.message || 'Gagal menghapus pesanan.')

  if (orderCode) {
    await supabase.from('order_lookup').delete().eq('order_code', orderCode)
  }
}
