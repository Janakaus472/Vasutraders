'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useCart } from '@/context/CartContext'
import { useProducts } from '@/hooks/useProducts'
import { useLanguage } from '@/context/LanguageContext'
import { trackWaClick } from '@/lib/trackWaClick'
import { BULK_ORDER_PHONE } from '@/lib/constants'

type Step = 'cart' | 'details' | 'review' | 'success'

interface CustomerDetails {
  shopName: string
  contactName: string
  phone: string
  locality: string
  email: string
}

// Flat delivery charge applied to every order (₹150)
const DELIVERY_FEE = Number(process.env.NEXT_PUBLIC_DELIVERY_FEE || 150)

const FIELD_STYLE: React.CSSProperties = {
  width: '100%',
  padding: '14px 16px',
  fontSize: '16px',
  borderRadius: '16px',
  border: '2.5px solid #FFD4A0',
  fontFamily: "'Plus Jakarta Sans', sans-serif",
  fontWeight: 600,
  color: '#1a1a1a',
  background: '#FFFAF5',
  outline: 'none',
  boxSizing: 'border-box',
  transition: 'border-color 0.2s',
}

const LABEL_STYLE: React.CSSProperties = {
  display: 'block',
  fontFamily: "'Plus Jakarta Sans', sans-serif",
  fontWeight: 800,
  fontSize: '15px',
  color: '#5C2D0F',
  marginBottom: '8px',
}

export default function CartPage() {
  const { items, addItem, removeItem, updateQuantity, clearCart } = useCart()
  const { products } = useProducts()
  const { lang } = useLanguage()
  const [step, setStep] = useState<Step>('cart')
  const [details, setDetails] = useState<CustomerDetails>(() => {
    try {
      const saved = localStorage.getItem('vt_customer')
      if (saved) return JSON.parse(saved)
    } catch {}
    return { shopName: '', contactName: '', phone: '', locality: '', email: '' }
  })
  const [hasSavedDetails, setHasSavedDetails] = useState(false)
  const [orderNumber, setOrderNumber] = useState('')
  const [successItems, setSuccessItems] = useState<{ name: string; quantity: number; unit: string }[]>([])
  const [waLink, setWaLink] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [payInfo, setPayInfo] = useState<{
    key_id: string
    razorpay_order_id: string
    order_db_id: string
    amount: number
    advance_rupees: number
    total_rupees: number
    advance_percent: number
  } | null>(null)
  const [payState, setPayState] = useState<'hidden' | 'idle' | 'opening' | 'paid' | 'error'>('hidden')
  const [payError, setPayError] = useState('')
  const [payId, setPayId] = useState('')
  const [upiConfig, setUpiConfig] = useState<{ upi_id: string; upi_name: string; advance_percent: number } | null>(null)
  const [upiPay, setUpiPay] = useState<{ amount: number; total: number } | null>(null)
  const [upiClaimed, setUpiClaimed] = useState(false)

  useEffect(() => {
    fetch('/api/payments/upi')
      .then(r => r.json())
      .then(d => { if (d.upi_id) setUpiConfig(d) })
      .catch(() => {})
  }, [])

  const cartProducts = items
    .map((item) => {
      const product = products.find((p) => p.id === item.productId)
      if (!product) return null
      const variant = item.variantId
        ? (product.bulkVariants || []).find(v => v.id === item.variantId)
        : undefined
      return { ...item, product, variant: variant ?? null }
    })
    .filter(Boolean) as { productId: string; quantity: number; variantId?: string; product: (typeof products)[0]; variant: import('@/types/product').BulkVariant | null }[]

  // Same logic as the product page: label = full standalone name, else "Product — qty unit"
  const getDisplayName = (product: (typeof products)[0], variant: import('@/types/product').BulkVariant | null) =>
    variant
      ? (variant.label || `${product.name} — ${variant.quantity} ${variant.unit}`)
      : product.name

  const handleConfirm = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          shop_name: details.shopName || '',
          contact_name: details.contactName || null,
          phone: details.phone,
          locality: details.locality,
          items: cartProducts.map(({ quantity, product, variant }) => ({
            name: getDisplayName(product, variant),
            quantity,
            unit: variant ? 'Pack' : product.unit,
            product_id: product.id,
            variant_id: variant?.id,
            price: variant ? (variant.price ?? product.pricePerUnit) : product.pricePerUnit,
          })),
        }),
      })
      if (!res.ok) throw new Error('Failed')
      const { order } = await res.json()
      setOrderNumber(order.order_number)
      setSuccessItems(order.items)

      // Build WhatsApp message — stored in state so user taps the button themselves
      // (auto window.open after await is blocked by mobile browsers)
      const waNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || ''
      const orderItems = (order.items as { name: string; quantity: number; unit: string; price?: number }[])
        .map((item) => {
          const priceStr = item.price && item.price > 0 ? ` — ₹${(item.price * item.quantity).toFixed(0)}` : ''
          return `• ${item.name} × ${item.quantity} ${item.unit}${priceStr}`
        })
        .join('\n')
      const priceTotal = (order.items as { price?: number; quantity: number }[])
        .reduce((s: number, i) => s + (i.price || 0) * i.quantity, 0)
      const grandTotal = priceTotal > 0 ? priceTotal + DELIVERY_FEE : 0
      const waMessage = [
        `🛒 *New Order — ${order.order_number}*`,
        '',
        details.shopName ? `🏪 Shop: ${details.shopName}` : '',
        details.contactName ? `👤 Name: ${details.contactName}` : '',
        details.phone ? `📱 Phone: ${details.phone}` : '',
        details.email ? `📧 Email: ${details.email}` : '',
        `📍 Area: ${details.locality}`,
        '',
        `*Items:*`,
        orderItems,
        priceTotal > 0 ? `\n🛒 Items: ₹${priceTotal.toFixed(0)}\n🚚 Delivery: ₹${DELIVERY_FEE}\n💰 *Total: ₹${grandTotal.toFixed(0)}*` : '',
        '',
        `Please confirm this order. Thank you!`,
      ].filter(Boolean).join('\n')
      setWaLink(`https://wa.me/${waNumber}?text=${encodeURIComponent(waMessage)}`)

      // Check whether online advance payment is available for this order
      try {
        const pr = await fetch('/api/payments/create-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ order_number: order.order_number }),
        })
        if (pr.ok) {
          const pd = await pr.json()
          if (pd.enabled) {
            setPayInfo(pd)
            setPayState('idle')
          }
        }
      } catch {}

      // Send email to owner (fire and forget)
      fetch('/api/orders/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          order_number: order.order_number,
          shop_name: details.shopName,
          contact_name: details.contactName,
          phone: details.phone,
          email: details.email,
          locality: details.locality,
          items: order.items,
        }),
      }).catch(() => {})

      // Save customer email if provided (fire and forget)
      if (details.email.trim()) {
        fetch('/api/customer-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            phone: details.phone,
            email: details.email.trim(),
            name: details.contactName,
            shop_name: details.shopName,
          }),
        }).catch(() => {})
      }

      // Save customer details for next order
      try { localStorage.setItem('vt_customer', JSON.stringify(details)) } catch {}
      setHasSavedDetails(true)

      // Compute UPI advance amount BEFORE the cart is cleared
      if (upiConfig?.upi_id) {
        const itemsRupees = cartProducts.reduce((sum, { quantity, product, variant }) => {
          const unitPrice = variant ? (variant.price ?? product.pricePerUnit) : product.pricePerUnit
          return sum + (unitPrice > 0 ? unitPrice * quantity : 0)
        }, 0)
        const pct = upiConfig.advance_percent || 25
        if (itemsRupees > 0) {
          const totalRupees = itemsRupees + DELIVERY_FEE
          setUpiPay({ amount: Math.max(1, Math.ceil((totalRupees * pct) / 100)), total: Math.round(totalRupees) })
          setUpiClaimed(false)
        }
      }

      clearCart()
      setStep('success')
    } catch {
      setError(lang === 'hi' ? 'कुछ गलत हुआ। दोबारा कोशिश करें।' : 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const startPayment = async () => {
    if (!payInfo) return
    setPayState('opening')
    setPayError('')
    try {
      // Load Razorpay checkout.js on demand
      await new Promise<void>((resolve, reject) => {
        if ((window as unknown as { Razorpay?: unknown }).Razorpay) return resolve()
        const s = document.createElement('script')
        s.src = 'https://checkout.razorpay.com/v1/checkout.js'
        s.onload = () => resolve()
        s.onerror = () => reject(new Error('Failed to load Razorpay'))
        document.body.appendChild(s)
      })

      const rzp = new (window as unknown as { Razorpay: new (options: Record<string, unknown>) => { open: () => void } }).Razorpay({
        key: payInfo.key_id,
        amount: payInfo.amount,
        currency: 'INR',
        name: 'Vasu Traders',
        description: `Advance payment — order ${orderNumber}`,
        order_id: payInfo.razorpay_order_id,
        prefill: {
          name: details.contactName || details.shopName || '',
          contact: details.phone,
        },
        notes: { order_number: orderNumber },
        theme: { color: '#FF6B00' },
        handler: async (response: {
          razorpay_payment_id: string
          razorpay_order_id: string
          razorpay_signature: string
        }) => {
          try {
            const v = await fetch('/api/payments/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                order_db_id: payInfo.order_db_id,
                ...response,
              }),
            })
            if (v.ok) {
              setPayId(response.razorpay_payment_id)
              setPayState('paid')
            } else {
              setPayError(
                lang === 'hi'
                  ? 'भुगतान हो गया लेकिन पुष्टि बाकी है — हम WhatsApp पर कन्फर्म करेंगे।'
                  : 'Payment received but verification is pending — we will confirm on WhatsApp.'
              )
              setPayState('error')
            }
          } catch {
            setPayError(
              lang === 'hi'
                ? 'भुगतान हो गया लेकिन पुष्टि बाकी है — हम WhatsApp पर कन्फर्म करेंगे।'
                : 'Payment received but verification is pending — we will confirm on WhatsApp.'
            )
            setPayState('error')
          }
        },
        modal: {
          ondismiss: () => setPayState('idle'),
        },
      })
      rzp.open()
    } catch {
      setPayError(
        lang === 'hi' ? 'भुगतान शुरू नहीं हो सका। कृपया फिर से कोशिश करें।' : 'Could not start the payment. Please try again.'
      )
      setPayState('idle')
    }
  }

  // Indian mobile: starts with 6,7,8,9 — 10 digits
  const validPhone = /^[6-9]\d{9}$/.test(details.phone)
  const validEmail = !details.email.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email.trim())
  const isDetailsValid =
    (details.phone === '' || validPhone) &&
    details.locality.trim() &&
    validEmail

  // ─── EMPTY CART ────────────────────────────────────────────────
  if (items.length === 0 && step !== 'success') {
    return (
      <div style={{
        maxWidth: '600px', margin: '0 auto', padding: '48px 16px',
        textAlign: 'center', fontFamily: "'Plus Jakarta Sans', sans-serif",
      }}>
        <div style={{ fontSize: '5rem', marginBottom: '20px' }}>🛒</div>
        <h2 style={{
          fontFamily: "'Bebas Neue', sans-serif", fontSize: '2.5rem',
          color: '#5C2D0F', letterSpacing: '1px', marginBottom: '12px',
        }}>
          {lang === 'hi' ? 'ऑर्डर खाली है' : 'Your order is empty'}
        </h2>
        <p style={{ color: '#8B4513', fontSize: '16px', marginBottom: '32px' }}>
          {lang === 'hi' ? 'कैटलॉग से सामान जोड़ें' : 'Add products from the catalog'}
        </p>
        <Link href="/catalog" style={{
          background: 'linear-gradient(135deg, #FF6B00, #FF9A3C)', color: '#fff',
          fontWeight: 700, padding: '16px 40px', borderRadius: '14px',
          fontSize: '18px', textDecoration: 'none', display: 'inline-block',
          boxShadow: '0 8px 24px rgba(255,107,0,0.4)',
        }}>
          {lang === 'hi' ? '📦 उत्पाद देखें' : '📦 Browse Products'}
        </Link>
      </div>
    )
  }

  // ─── SUCCESS ────────────────────────────────────────────────────
  if (step === 'success') {
    // Unique categories from catalog for "keep shopping" grid
    const categories = Array.from(new Set(products.map(p => p.category).filter(Boolean)))

    return (
      <div style={{
        maxWidth: '640px', margin: '0 auto', padding: '40px 16px 48px',
        fontFamily: "'Plus Jakarta Sans', sans-serif",
      }}>
        <style>{`
          .cat-card { transition: transform 0.15s, box-shadow 0.15s; }
          .cat-card:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(92,45,15,0.18) !important; }
          .cat-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; }
          @media (min-width: 480px) { .cat-grid { grid-template-columns: repeat(3, 1fr); } }
        `}</style>

        {/* Confirmation block */}
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '6rem', marginBottom: '16px' }}>✅</div>
          <h1 style={{
            fontFamily: "'Bebas Neue', sans-serif", fontSize: 'clamp(2.5rem, 8vw, 4rem)',
            color: '#15803d', letterSpacing: '1px', marginBottom: '8px',
          }}>
            {lang === 'hi' ? 'ऑर्डर हो गया!' : 'Order Placed!'}
          </h1>
          <div style={{
            background: 'rgba(255,240,230,0.95)', border: '2px solid #FFD4A0',
            borderRadius: '20px', padding: '28px 24px', margin: '24px 0',
          }}>
            <p style={{ fontSize: '15px', color: '#8B4513', marginBottom: '8px', fontWeight: 600 }}>
              {lang === 'hi' ? 'ऑर्डर नंबर' : 'Order Number'}
            </p>
            <p style={{
              fontFamily: "'Bebas Neue', sans-serif", fontSize: '2.5rem',
              color: '#C2410C', letterSpacing: '3px', margin: '0 0 16px',
            }}>
              {orderNumber}
            </p>
            <p style={{ fontSize: '18px', color: '#5C2D0F', fontWeight: 700, lineHeight: 1.6 }}>
              {lang === 'hi' ? 'ऑर्डर देने के लिए धन्यवाद! हम जल्द WhatsApp पर पुष्टि करेंगे।' : 'Thank you for placing an order with us! We will confirm it shortly on WhatsApp.'}
            </p>
            {successItems.length > 0 && (
              <div style={{ marginTop: '16px', borderTop: '1px solid #FFD4A0', paddingTop: '16px', textAlign: 'left' }}>
                {successItems.map((item, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', fontSize: '14px', color: '#5C2D0F', borderBottom: i < successItems.length - 1 ? '1px solid #FFE0C0' : 'none' }}>
                    <span style={{ fontWeight: 600 }}>{item.name}</span>
                    <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1rem' }}>× {item.quantity} {item.unit}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'stretch' }}>
            {waLink && (
              <a href={waLink} target="_blank" rel="noopener noreferrer" onClick={() => trackWaClick('Order Success', `Order ${orderNumber}`)} style={{
                background: 'linear-gradient(135deg, #25D366, #128C7E)', color: '#fff',
                fontWeight: 800, padding: '18px 32px', borderRadius: '14px',
                fontSize: '18px', textDecoration: 'none', textAlign: 'center',
                boxShadow: '0 8px 24px rgba(37,211,102,0.4)',
              }}>
                💬 {lang === 'hi' ? 'WhatsApp पर भेजें' : 'Send Order on WhatsApp'}
              </a>
            )}
            {payState !== 'hidden' && payState !== 'paid' && (
              <>
                <button
                  onClick={startPayment}
                  disabled={payState === 'opening'}
                  style={{
                    background: 'linear-gradient(135deg, #FF6B00, #FF9A3C)', color: '#fff',
                    fontWeight: 800, padding: '18px 32px', borderRadius: '14px',
                    fontSize: '17px', border: 'none', cursor: payState === 'opening' ? 'wait' : 'pointer',
                    boxShadow: '0 8px 24px rgba(255,107,0,0.35)', textAlign: 'center',
                    opacity: payState === 'opening' ? 0.7 : 1,
                  }}
                >
                  {payState === 'opening'
                    ? (lang === 'hi' ? 'रज़ोरपे खुल रहा है…' : 'Opening Razorpay…')
                    : (lang === 'hi'
                        ? `अ‍ॉनलाइन एडवांस भुगतान करें — ₹${payInfo?.advance_rupees ?? ''} (${payInfo?.advance_percent ?? 25}%)`
                        : `Pay ${payInfo?.advance_percent ?? 25}% advance online — ₹${payInfo?.advance_rupees ?? ''}`)}
                </button>
                {payInfo && (
                  <p style={{ color: '#8B4513', fontSize: '12.5px', margin: '-4px 0 0', textAlign: 'center', lineHeight: 1.5 }}>
                    {lang === 'hi'
                      ? (payInfo.advance_rupees >= payInfo.total_rupees
                          ? `कुल ऑर्डर ₹${payInfo.total_rupees} (डिलीवरी ₹150 सहित) — पूरा भुगतान अब करें (UPI / कार्ड / नेटबैंकिंग)`
                          : `कुल ऑर्डर ₹${payInfo.total_rupees} — अब ₹${payInfo.advance_rupees} एडवांस दें, बाकी डिलीवरी पर`)
                      : (payInfo.advance_rupees >= payInfo.total_rupees
                          ? `Order total ₹${payInfo.total_rupees} (incl. ₹150 delivery) — full payment now (UPI / card / netbanking)`
                          : `Order total ₹${payInfo.total_rupees} — pay ₹${payInfo.advance_rupees} now, rest on delivery`)}
                  </p>
                )}
                {payError && (
                  <p style={{ color: '#B91C1C', fontSize: '13px', fontWeight: 600, margin: '0', textAlign: 'center' }}>{payError}</p>
                )}
              </>
            )}
            {payState === 'paid' && (
              <div style={{
                background: '#DCFCE7', border: '2px solid #86EFAC', borderRadius: '14px',
                padding: '16px', textAlign: 'center',
              }}>
                <p style={{ color: '#166534', fontWeight: 800, fontSize: '16px', margin: '0 0 4px' }}>
                  ✅ {lang === 'hi' ? 'एडवांस भुगतान प्राप्त हुआ!' : 'Advance payment received!'}
                </p>
                <p style={{ color: '#166534', fontSize: '13px', margin: 0 }}>
                  {lang === 'hi' ? 'भुगतान ID' : 'Payment ID'}: {payId}
                </p>
              </div>
            )}
            {upiConfig?.upi_id && upiPay && !upiClaimed && (
              <div style={{ background: '#F0F9FF', border: '2px solid #BAE6FD', borderRadius: '14px', padding: '18px' }}>
                <p style={{ fontWeight: 800, fontSize: '15px', color: '#0B2748', margin: '0 0 12px', textAlign: 'center' }}>
                  💳 Pay {upiConfig.advance_percent}% advance — ₹{upiPay.amount} via UPI
                </p>
                <a
                  href={`upi://pay?pa=${encodeURIComponent(upiConfig.upi_id)}&pn=${encodeURIComponent(upiConfig.upi_name)}&am=${upiPay.amount}&cu=INR&tn=${encodeURIComponent(orderNumber)}`}
                  style={{
                    display: 'block', background: 'linear-gradient(135deg, #5C2D0F, #8B4513)', color: '#fff',
                    fontWeight: 800, padding: '16px 24px', borderRadius: '12px',
                    fontSize: '16px', textDecoration: 'none', textAlign: 'center',
                  }}
                >
                  📲 Pay ₹{upiPay.amount} via UPI app
                </a>
                <p style={{ fontSize: '12px', color: '#8194a9', textAlign: 'center', margin: '10px 0', lineHeight: 1.5 }}>
                  Opens GPay / PhonePe / Paytm (on your phone).<br />
                  UPI ID: <strong>{upiConfig.upi_id}</strong> ({upiConfig.upi_name})
                </p>
                <button
                  onClick={() => setUpiClaimed(true)}
                  style={{
                    width: '100%', background: '#fff', color: '#0B2748', border: '2px solid #0B2748',
                    fontWeight: 700, padding: '12px', borderRadius: '10px', fontSize: '14px', cursor: 'pointer',
                  }}
                >
                  ✅ {lang === 'hi' ? 'मैंने भुगतान कर दिया' : 'I have paid — confirm'}
                </button>
              </div>
            )}
            {upiClaimed && upiPay && (
              <div style={{ background: '#DCFCE7', border: '2px solid #86EFAC', borderRadius: '14px', padding: '16px', textAlign: 'center' }}>
                <p style={{ color: '#166534', fontWeight: 800, fontSize: '15px', margin: '0 0 8px' }}>
                  ✅ {lang === 'hi' ? 'UPI भुगतान के रूप में चिह्नित' : 'Marked as paid via UPI — ₹' + upiPay.amount}
                </p>
                <a
                  href={`https://wa.me/${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || ''}?text=${encodeURIComponent(`💰 I have paid ₹${upiPay.amount} advance (UPI) for order ${orderNumber}. Please confirm.`)}`}
                  target="_blank" rel="noopener noreferrer"
                  style={{ display: 'inline-block', background: 'linear-gradient(135deg, #25D366, #128C7E)', color: '#fff', fontWeight: 700, padding: '10px 20px', borderRadius: '10px', fontSize: '13px', textDecoration: 'none' }}
                >
                  💬 Send payment confirmation on WhatsApp
                </a>
                <p style={{ color: '#8194a9', fontSize: '11.5px', margin: '8px 0 0' }}>
                  {lang === 'hi' ? 'भुगतान की पुष्टि PhonePe से होगी।' : 'Payment receipt is confirmed by Vasu Traders on PhonePe.'}
                </p>
              </div>
            )}
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <a href={`tel:${process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || ''}`} style={{
                background: 'rgba(92,45,15,0.1)', color: '#5C2D0F',
                fontWeight: 700, padding: '14px 28px', borderRadius: '14px',
                fontSize: '16px', textDecoration: 'none', border: '2px solid #FFD4A0',
              }}>
                📞 {lang === 'hi' ? 'कॉल करें' : 'Call Us'}
              </a>
              <Link href="/" style={{
                background: 'rgba(92,45,15,0.1)', color: '#5C2D0F',
                fontWeight: 700, padding: '14px 28px', borderRadius: '14px',
                fontSize: '16px', textDecoration: 'none', border: '2px solid #FFD4A0',
              }}>
                🏠 {lang === 'hi' ? 'होम' : 'Home'}
              </Link>
            </div>
          </div>
        </div>

        {/* ── Keep Shopping ── */}
        <div style={{ marginTop: '48px' }}>
          <div style={{
            background: 'linear-gradient(135deg, #FFF8F0, #FFF0E0)',
            border: '2px solid #FFD4A0', borderRadius: '20px', padding: '28px 24px',
          }}>
            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <p style={{ fontSize: '1.8rem', marginBottom: '8px' }}>🛍️</p>
              <h2 style={{
                fontFamily: "'Bebas Neue', sans-serif", fontSize: 'clamp(1.6rem, 5vw, 2.2rem)',
                color: '#5C2D0F', letterSpacing: '1px', margin: '0 0 6px',
              }}>
                Want to Add More Products?
              </h2>
              <p style={{ color: '#8B4513', fontSize: '14px', fontWeight: 600, margin: 0 }}>
                Browse our full catalog and place another order anytime
              </p>
            </div>

            {/* Category grid */}
            {categories.length > 0 && (
              <div className="cat-grid" style={{ marginBottom: '16px' }}>
                {categories.map(cat => (
                  <Link
                    key={cat}
                    href={`/catalog?category=${encodeURIComponent(cat)}`}
                    className="cat-card"
                    style={{
                      display: 'block', textDecoration: 'none',
                      background: '#fff', border: '1.5px solid #FFD4A0',
                      borderRadius: '14px', padding: '14px 12px',
                      textAlign: 'center',
                      boxShadow: '0 2px 8px rgba(92,45,15,0.08)',
                    }}
                  >
                    <p style={{
                      fontWeight: 800, fontSize: '13px', color: '#5C2D0F',
                      margin: 0, lineHeight: 1.3,
                      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    }}>
                      {cat}
                    </p>
                  </Link>
                ))}
              </div>
            )}

            <Link href="/catalog" style={{
              display: 'block', textAlign: 'center',
              background: 'linear-gradient(135deg, #FF6B00, #FF9A3C)', color: '#fff',
              fontWeight: 800, padding: '16px', borderRadius: '14px',
              fontSize: '17px', textDecoration: 'none',
              boxShadow: '0 6px 20px rgba(255,107,0,0.4)',
            }}>
              📦 Browse All Products →
            </Link>
          </div>
        </div>
      </div>
    )
  }

  // ─── STEP: CART ─────────────────────────────────────────────────
  if (step === 'cart') {
    const today = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    const getEffectivePrice = (i: typeof cartProducts[0]) =>
      i.variant ? (i.variant.price ?? 0) : i.product.pricePerUnit
    const hasPrice = cartProducts.some(i => getEffectivePrice(i) > 0)
    const total = cartProducts.reduce((s, i) => s + getEffectivePrice(i) * i.quantity, 0)

    return (
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px 14px', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
        <style>{`
          .notepad-line { border-bottom: 1.5px solid #d4e4f7; padding: 10px 0 10px 12px; display: flex; justify-content: space-between; align-items: center; }
          .cart-grid { display: grid; grid-template-columns: 1fr; gap: 24px; align-items: start; }
          @media (min-width: 1024px) { .cart-grid { grid-template-columns: minmax(0, 1fr) 340px; gap: 32px; } }
          .cart-notepad { display: none; }
          @media (min-width: 1024px) { .cart-notepad { display: block; } }
          .cart-table-header { display: none; }
          @media (min-width: 768px) { .cart-table-header { display: grid; } }
          .cart-row { display: flex; flex-direction: column; gap: 10px; padding: 14px 16px; }
          @media (min-width: 768px) { .cart-row { display: grid; grid-template-columns: minmax(0, 1fr) auto auto auto auto; gap: 12px; align-items: center; padding: 16px 24px; } }
          .cart-product-name { font-weight: 700; color: #1a1a1a; font-size: 14px; margin: 0 0 2px; word-break: break-word; overflow-wrap: anywhere; line-height: 1.3; }
          @media (min-width: 768px) { .cart-product-name { font-size: 14px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } }
          .cart-mobile-row-meta { display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%; min-width: 0; }
          @media (min-width: 768px) { .cart-mobile-row-meta { display: contents; } }
        `}</style>

        <div className="cart-grid">

          {/* ── LEFT: Editable cart ── */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
              <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '2.8rem', color: '#5C2D0F', letterSpacing: '1px', margin: 0 }}>
                🛒 {lang === 'hi' ? 'मेरा ऑर्डर' : 'My Order'}
              </h1>
              <button onClick={clearCart} style={{ background: 'none', border: '1.5px solid #fca5a5', color: '#ef4444', padding: '7px 16px', borderRadius: '10px', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>
                {lang === 'hi' ? 'सब हटाएं' : 'Clear all'}
              </button>
            </div>

            <a href={`tel:${BULK_ORDER_PHONE}`} style={{ display: 'block', background: '#FEF3C7', color: '#7f1d1d', border: '1.5px solid #FAC41A', borderRadius: '12px', padding: '10px 14px', marginBottom: '16px', fontWeight: 700, fontSize: '14px', textDecoration: 'none' }}>
              📞 {lang === 'hi' ? 'बड़ा ऑर्डर है? कॉल करें: +91 94250 73114' : 'Ordering in bulk? Call us: +91 94250 73114'}
            </a>

            <div style={{ background: '#fff', borderRadius: '20px', overflow: 'hidden', boxShadow: '0 4px 20px rgba(92,45,15,0.10)', marginBottom: '24px' }}>
              <div className="cart-table-header" style={{ gridTemplateColumns: 'minmax(0,1fr) auto auto auto auto', gap: '12px', padding: '14px 24px', background: '#5C2D0F', color: '#FFD4A0', fontSize: '11px', fontWeight: 700, letterSpacing: '2px', textTransform: 'uppercase' }}>
                <div>{lang === 'hi' ? 'उत्पाद' : 'Product'}</div>
                <div style={{ textAlign: 'center' }}>{lang === 'hi' ? 'कीमत' : 'Price'}</div>
                <div style={{ textAlign: 'center' }}>{lang === 'hi' ? 'मात्रा' : 'Qty'}</div>
                <div style={{ textAlign: 'right' }}>{lang === 'hi' ? 'कुल' : 'Total'}</div>
                <div />
              </div>

              {cartProducts.map(({ productId, variantId, quantity, product, variant }, idx) => {
                const displayImage = variant?.imageUrl || product.imageUrl || '/placeholder-product.png'
                const displayPrice = variant ? (variant.price ?? 0) : product.pricePerUnit
                const displayUnit = variant ? variant.unit : product.unit
                return (
                <div key={`${productId}:${variantId || ''}`} className="cart-row" style={{ borderBottom: idx < cartProducts.length - 1 ? '1px solid #FFF0E0' : 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                    <div style={{ position: 'relative', width: '48px', height: '48px', borderRadius: '10px', overflow: 'hidden', background: '#FFF8F0', flexShrink: 0, border: '1px solid #FFE0C0' }}>
                      <Image src={displayImage} alt={product.name} fill style={{ objectFit: 'contain', padding: '4px' }} />
                    </div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <p className="cart-product-name">{getDisplayName(product, variant)}</p>
                      <p style={{ color: '#9ca3af', fontSize: '12px', margin: 0 }}>per {displayUnit}</p>
                    </div>
                  </div>
                  <div className="cart-mobile-row-meta">
                    <div style={{ textAlign: 'center', flexShrink: 0 }}>
                      {displayPrice > 0
                        ? <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.1rem', color: '#374151' }}>₹{displayPrice.toFixed(0)}</span>
                        : <span style={{ color: '#FF6B00', fontSize: '11px', fontWeight: 700 }}>On Request</span>}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', background: '#FF6B00', borderRadius: '10px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(255,107,0,0.3)' }}>
                        <button onClick={() => removeItem(productId, variantId)} style={{ width: '32px', height: '32px', color: '#fff', fontSize: '16px', fontWeight: 700, border: 'none', cursor: 'pointer', background: 'transparent' }}>−</button>
                        <span style={{ color: '#fff', fontFamily: "'Bebas Neue', sans-serif", fontSize: '1rem', minWidth: `${Math.max(20, String(quantity).length * 10)}px`, textAlign: 'center', padding: '0 4px' }}>{quantity}</span>
                        <button onClick={() => addItem(productId, variantId)} style={{ width: '32px', height: '32px', color: '#fff', fontSize: '16px', fontWeight: 700, border: 'none', cursor: 'pointer', background: 'transparent' }}>+</button>
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      {displayPrice > 0
                        ? <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.1rem', color: '#15803d' }}>₹{(displayPrice * quantity).toFixed(0)}</span>
                        : <span style={{ color: '#9ca3af' }}>—</span>}
                    </div>
                    <button
                      onClick={() => updateQuantity(productId, 0, variantId)}
                      title="Remove item"
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#fca5a5', padding: '4px', flexShrink: 0, lineHeight: 1, borderRadius: '6px', transition: 'color 0.15s' }}
                      onMouseEnter={e => (e.currentTarget.style.color = '#ef4444')}
                      onMouseLeave={e => (e.currentTarget.style.color = '#fca5a5')}
                    >
                      <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
                )
              })}
            </div>

            {/* Add more products nudge */}
            <Link href="/catalog" style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
              marginBottom: '16px', padding: '12px 16px',
              background: '#FFF8F0', border: '1.5px dashed #FFB880',
              borderRadius: '14px', textDecoration: 'none',
              color: '#C2410C', fontWeight: 700, fontSize: '14px',
              transition: 'background 0.15s',
            }}>
              <span style={{ fontSize: '18px' }}>➕</span>
              {lang === 'hi' ? 'और उत्पाद जोड़ें' : 'Add more products'}
              <span style={{ color: '#FF6B00' }}>→</span>
            </Link>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={() => setStep('details')} style={{ background: 'linear-gradient(135deg, #FF6B00, #FF9A3C)', color: '#fff', border: 'none', cursor: 'pointer', padding: '16px 32px', borderRadius: '16px', fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: 'clamp(16px, 4vw, 20px)', boxShadow: '0 8px 32px rgba(255,107,0,0.45)', display: 'flex', alignItems: 'center', gap: '12px', width: '100%', justifyContent: 'center' }}>
                {lang === 'hi' ? 'ऑर्डर पक्का करें →' : 'Confirm Order →'}
              </button>
            </div>
          </div>

          {/* ── RIGHT: Notepad ── */}
          <div className="cart-notepad" style={{ position: 'sticky', top: '80px' }}>
            {/* Spiral holes */}
            <div style={{ display: 'flex', justifyContent: 'space-around', padding: '0 24px', marginBottom: '-8px', position: 'relative', zIndex: 2 }}>
              {Array.from({ length: 7 }).map((_, i) => (
                <div key={i} style={{ width: '18px', height: '18px', borderRadius: '50%', background: 'rgba(92,45,15,0.15)', border: '2.5px solid rgba(92,45,15,0.25)', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.15)' }} />
              ))}
            </div>

            {/* Paper */}
            <div style={{
              background: '#FEFCE8',
              borderRadius: '4px',
              boxShadow: '2px 4px 16px rgba(0,0,0,0.18), 4px 8px 32px rgba(0,0,0,0.10)',
              overflow: 'hidden',
              backgroundImage: 'repeating-linear-gradient(transparent, transparent 31px, #d4e4f7 31px, #d4e4f7 32px)',
              backgroundSize: '100% 32px',
              position: 'relative',
            }}>
              {/* Red margin line */}
              <div style={{ position: 'absolute', left: '44px', top: 0, bottom: 0, width: '2px', background: 'rgba(220,60,60,0.35)', zIndex: 1 }} />

              {/* Header block */}
              <div style={{ background: '#5C2D0F', padding: '16px 20px 14px 52px', position: 'relative', zIndex: 2 }}>
                <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.3rem', color: '#FFD4A0', letterSpacing: '2px' }}>VASU TRADERS</div>
                <div style={{ fontSize: '10px', color: '#FFB880', fontWeight: 600, marginTop: '2px' }}>ORDER SLIP · {today}</div>
              </div>

              {/* Items */}
              <div style={{ padding: '8px 20px 8px 52px', position: 'relative', zIndex: 2 }}>
                {cartProducts.map(({ productId, variantId, quantity, product, variant }) => (
                  <div key={`${productId}:${variantId || ''}`} className="notepad-line">
                    <div style={{ flex: 1, paddingRight: '8px' }}>
                      <span style={{ fontWeight: 700, fontSize: '13px', color: '#1a1a1a', lineHeight: 1.3, display: 'block' }}>{getDisplayName(product, variant)}</span>
                    </div>
                    <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.2rem', color: '#C2410C', whiteSpace: 'nowrap' }}>× {quantity}</span>
                  </div>
                ))}

                {/* Total */}
                {hasPrice && (
                  <div style={{ borderTop: '2px solid #C2410C', marginTop: '8px', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 800, fontSize: '13px', color: '#5C2D0F' }}>ITEMS TOTAL</span>
                      <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.3rem', color: '#15803d' }}>₹{total.toFixed(0)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 800, fontSize: '13px', color: '#5C2D0F' }}>DELIVERY</span>
                      <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.3rem', color: '#15803d' }}>₹{DELIVERY_FEE}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px dashed #C2410C', paddingTop: '8px' }}>
                      <span style={{ fontWeight: 800, fontSize: '14px', color: '#5C2D0F' }}>TOTAL</span>
                      <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.6rem', color: '#15803d' }}>₹{(total + DELIVERY_FEE).toFixed(0)}</span>
                    </div>
                  </div>
                )}
                {!hasPrice && (
                  <div style={{ borderTop: '2px solid #C2410C', marginTop: '8px', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 800, fontSize: '13px', color: '#5C2D0F' }}>DELIVERY</span>
                    <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.3rem', color: '#15803d' }}>₹{DELIVERY_FEE}</span>
                  </div>
                )}

                {/* Footer note */}
                <div style={{ paddingTop: hasPrice ? '4px' : '16px', paddingBottom: '16px' }}>
                  <p style={{ fontSize: '10px', color: '#92400e', fontStyle: 'italic', margin: 0, lineHeight: 1.5 }}>
                    * Prices confirmed on order. Wholesale rates apply.
                  </p>
                </div>
              </div>
            </div>

            {/* Paper shadow/fold */}
            <div style={{ height: '6px', background: 'linear-gradient(to bottom, rgba(0,0,0,0.06), transparent)', marginTop: '-2px', borderRadius: '0 0 4px 4px' }} />
          </div>

        </div>
      </div>
    )
  }

  // ─── STEP: DETAILS ──────────────────────────────────────────────
  if (step === 'details') {
    const today = new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    const getEffectivePrice = (i: typeof cartProducts[0]) =>
      i.variant ? (i.variant.price ?? 0) : i.product.pricePerUnit
    const hasPrice = cartProducts.some(i => getEffectivePrice(i) > 0)
    const total = cartProducts.reduce((s, i) => s + getEffectivePrice(i) * i.quantity, 0)

    return (
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px 14px', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
        <style>{`.notepad-line { border-bottom: 1.5px solid #d4e4f7; padding: 10px 0 10px 12px; display: flex; justify-content: space-between; align-items: center; } .cart-notepad-d { display: none; } @media (min-width: 1024px) { .cart-notepad-d { display: block; } } .details-grid { display: grid; grid-template-columns: 1fr; gap: 24px; align-items: start; } @media (min-width: 1024px) { .details-grid { grid-template-columns: minmax(0, 1fr) 340px; gap: 32px; } }`}</style>

        <div className="details-grid">

          {/* ── LEFT: Form ── */}
          <div>
            <button onClick={() => setStep('cart')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#8B4513', fontSize: '16px', fontWeight: 700, marginBottom: '24px', padding: 0 }}>
              ← Back
            </button>

            <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 'clamp(2rem, 7vw, 3rem)', color: '#5C2D0F', letterSpacing: '1px', marginBottom: '8px' }}>
              Your Details
            </h1>
            <p style={{ color: '#8B4513', fontSize: '16px', marginBottom: '36px' }}>
              Fill in below to place your order
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div>
                <label style={LABEL_STYLE}>🏪 Shop Name <span style={{ fontWeight: 400, fontSize: '13px', color: '#9ca3af' }}>(optional)</span></label>
                <input type="text" autoComplete="off" value={details.shopName} onChange={e => setDetails(d => ({ ...d, shopName: e.target.value }))} placeholder="Your shop name (optional)" style={FIELD_STYLE} onFocus={e => (e.target.style.borderColor = '#FF6B00')} onBlur={e => (e.target.style.borderColor = '#FFD4A0')} />
              </div>
              <div>
                <label style={LABEL_STYLE}>👤 Your Name <span style={{ fontWeight: 400, fontSize: '13px', color: '#9ca3af' }}>(optional)</span></label>
                <input type="text" autoComplete="off" value={details.contactName} onChange={e => setDetails(d => ({ ...d, contactName: e.target.value }))} placeholder="Your name (optional)" style={FIELD_STYLE} onFocus={e => (e.target.style.borderColor = '#FF6B00')} onBlur={e => (e.target.style.borderColor = '#FFD4A0')} />
              </div>
              <div>
                <label style={LABEL_STYLE}>📱 Mobile Number <span style={{ fontWeight: 400, fontSize: '13px', color: '#9ca3af' }}>(optional)</span></label>
                <input type="tel" inputMode="numeric" pattern="[0-9]*" value={details.phone} onChange={e => {
                    let v = e.target.value.replace(/\D/g, '')
                    // Strip country code prefixes commonly pasted from contacts
                    if (v.length === 12 && v.startsWith('91')) v = v.slice(2)
                    else if (v.length === 11 && v.startsWith('0')) v = v.slice(1)
                    if (v.length > 10) v = v.slice(0, 10)
                    setDetails(d => ({ ...d, phone: v }))
                  }} autoComplete="off" placeholder="10-digit number" style={FIELD_STYLE} onFocus={e => (e.target.style.borderColor = '#FF6B00')} onBlur={e => (e.target.style.borderColor = '#FFD4A0')} />
                {details.phone && !validPhone && (
                  <p style={{ color: '#ef4444', fontSize: '14px', marginTop: '6px', fontWeight: 600 }}>Enter a valid Indian mobile number (starts with 6-9)</p>
                )}
              </div>
              <div>
                <label style={LABEL_STYLE}>📍 Area / Locality *</label>
                <input type="text" autoComplete="off" value={details.locality} onChange={e => setDetails(d => ({ ...d, locality: e.target.value }))} placeholder="Your area / locality" style={FIELD_STYLE} onFocus={e => (e.target.style.borderColor = '#FF6B00')} onBlur={e => (e.target.style.borderColor = '#FFD4A0')} />
              </div>
              <div>
                <label style={LABEL_STYLE}>📧 Email <span style={{ fontWeight: 400, fontSize: '13px', color: '#9ca3af' }}>(optional)</span></label>
                <input type="email" autoComplete="email" value={details.email} onChange={e => setDetails(d => ({ ...d, email: e.target.value }))} placeholder="your@email.com (optional)" style={FIELD_STYLE} onFocus={e => (e.target.style.borderColor = '#FF6B00')} onBlur={e => (e.target.style.borderColor = '#FFD4A0')} />
                {details.email.trim() && !validEmail && (
                  <p style={{ color: '#ef4444', fontSize: '14px', marginTop: '6px', fontWeight: 600 }}>Enter a valid email address</p>
                )}
              </div>
            </div>

            <button onClick={() => setStep('review')} disabled={!isDetailsValid} style={{ marginTop: '24px', width: '100%', background: isDetailsValid ? 'linear-gradient(135deg, #FF6B00, #FF9A3C)' : '#e5e7eb', color: isDetailsValid ? '#fff' : '#9ca3af', border: 'none', cursor: isDetailsValid ? 'pointer' : 'not-allowed', padding: '18px', borderRadius: '16px', fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, fontSize: 'clamp(16px, 4vw, 20px)', boxShadow: isDetailsValid ? '0 8px 32px rgba(255,107,0,0.4)' : 'none', transition: 'all 0.2s' }}>
              Next →
            </button>
          </div>

          {/* ── RIGHT: Notepad ── */}
          <div className="cart-notepad-d" style={{ position: 'sticky', top: '80px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-around', padding: '0 24px', marginBottom: '-8px', position: 'relative', zIndex: 2 }}>
              {Array.from({ length: 7 }).map((_, i) => (
                <div key={i} style={{ width: '18px', height: '18px', borderRadius: '50%', background: 'rgba(92,45,15,0.15)', border: '2.5px solid rgba(92,45,15,0.25)', boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.15)' }} />
              ))}
            </div>
            <div style={{ background: '#FEFCE8', borderRadius: '4px', boxShadow: '2px 4px 16px rgba(0,0,0,0.18), 4px 8px 32px rgba(0,0,0,0.10)', overflow: 'hidden', backgroundImage: 'repeating-linear-gradient(transparent, transparent 31px, #d4e4f7 31px, #d4e4f7 32px)', backgroundSize: '100% 32px', position: 'relative' }}>
              <div style={{ position: 'absolute', left: '44px', top: 0, bottom: 0, width: '2px', background: 'rgba(220,60,60,0.35)', zIndex: 1 }} />
              <div style={{ background: '#5C2D0F', padding: '16px 20px 14px 52px', position: 'relative', zIndex: 2 }}>
                <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.3rem', color: '#FFD4A0', letterSpacing: '2px' }}>VASU TRADERS</div>
                <div style={{ fontSize: '10px', color: '#FFB880', fontWeight: 600, marginTop: '2px' }}>ORDER SLIP · {today}</div>
              </div>
              <div style={{ padding: '8px 20px 8px 52px', position: 'relative', zIndex: 2 }}>
                {cartProducts.map(({ productId, variantId, quantity, product, variant }) => (
                  <div key={`${productId}:${variantId || ''}`} className="notepad-line">
                    <div style={{ flex: 1, paddingRight: '8px' }}>
                      <span style={{ fontWeight: 700, fontSize: '13px', color: '#1a1a1a', lineHeight: 1.3, display: 'block' }}>{getDisplayName(product, variant)}</span>
                    </div>
                    <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.2rem', color: '#C2410C', whiteSpace: 'nowrap' }}>× {quantity}</span>
                  </div>
                ))}
                {hasPrice && (
                  <div style={{ borderTop: '2px solid #C2410C', marginTop: '8px', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 800, fontSize: '13px', color: '#5C2D0F' }}>ITEMS TOTAL</span>
                      <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.3rem', color: '#15803d' }}>₹{total.toFixed(0)}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontWeight: 800, fontSize: '13px', color: '#5C2D0F' }}>DELIVERY</span>
                      <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.3rem', color: '#15803d' }}>₹{DELIVERY_FEE}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px dashed #C2410C', paddingTop: '8px' }}>
                      <span style={{ fontWeight: 800, fontSize: '14px', color: '#5C2D0F' }}>TOTAL</span>
                      <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.6rem', color: '#15803d' }}>₹{(total + DELIVERY_FEE).toFixed(0)}</span>
                    </div>
                  </div>
                )}
                {!hasPrice && (
                  <div style={{ borderTop: '2px solid #C2410C', marginTop: '8px', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 800, fontSize: '13px', color: '#5C2D0F' }}>DELIVERY</span>
                    <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.3rem', color: '#15803d' }}>₹{DELIVERY_FEE}</span>
                  </div>
                )}
                <div style={{ paddingTop: hasPrice ? '4px' : '16px', paddingBottom: '16px' }}>
                  <p style={{ fontSize: '10px', color: '#92400e', fontStyle: 'italic', margin: 0, lineHeight: 1.5 }}>* Prices confirmed on order. Wholesale rates apply.</p>
                </div>
              </div>
            </div>
            <div style={{ height: '6px', background: 'linear-gradient(to bottom, rgba(0,0,0,0.06), transparent)', marginTop: '-2px', borderRadius: '0 0 4px 4px' }} />
          </div>

        </div>
      </div>
    )
  }

  // ─── STEP: REVIEW ───────────────────────────────────────────────
  return (
    <div style={{ maxWidth: '560px', margin: '0 auto', padding: '24px 14px', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <button onClick={() => setStep('details')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#8B4513', fontSize: '16px', fontWeight: 700, marginBottom: '24px', padding: 0 }}>
        ← Back
      </button>

      <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 'clamp(2rem, 7vw, 3rem)', color: '#5C2D0F', letterSpacing: '1px', marginBottom: '8px' }}>
        Review Order
      </h1>
      <p style={{ color: '#8B4513', fontSize: '16px', marginBottom: '28px' }}>
        Check once before placing
      </p>

      {/* Order items */}
      <div style={{ background: 'rgba(255,240,230,0.95)', border: '2px solid #FFD4A0', borderRadius: '20px', padding: '24px', marginBottom: '16px' }}>
        <p style={{ fontWeight: 800, fontSize: '16px', color: '#5C2D0F', marginBottom: '16px', textTransform: 'uppercase', letterSpacing: '1px' }}>
          🛒 Items
        </p>
        {cartProducts.map(({ productId, variantId, quantity, product, variant }) => (
          <div key={`${productId}:${variantId || ''}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #FFE0C0', gap: '8px' }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <span style={{ fontWeight: 700, fontSize: '15px', color: '#1a1a1a', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{getDisplayName(product, variant)}</span>
            </div>
            <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.2rem', color: '#FF6B00', flexShrink: 0 }}>× {quantity}</span>
          </div>
        ))}
      </div>

      {/* Customer details */}
      <div style={{ background: 'rgba(255,240,230,0.95)', border: '2px solid #FFD4A0', borderRadius: '20px', padding: '24px', marginBottom: '28px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <p style={{ fontWeight: 800, fontSize: '16px', color: '#5C2D0F', margin: 0, textTransform: 'uppercase', letterSpacing: '1px' }}>
            👤 Your Details
          </p>
          <button onClick={() => setStep('details')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#FF6B00', fontSize: '14px', fontWeight: 700, padding: 0, textDecoration: 'underline' }}>
            {lang === 'hi' ? 'बदलें' : 'Change'}
          </button>
        </div>
        {[
          { label: '🏪 Shop', value: details.shopName || '—' },
          { label: '👤 Name', value: details.contactName || '—' },
          { label: '📱 Mobile', value: details.phone || '—' },
          { label: '📧 Email', value: details.email || '—' },
          { label: '📍 Area', value: details.locality },
        ].map(({ label, value }) => (
          <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #FFE0C0' }}>
            <span style={{ fontWeight: 600, fontSize: '16px', color: '#8B4513' }}>{label}</span>
            <span style={{ fontWeight: 700, fontSize: '17px', color: '#1a1a1a', textAlign: 'right', maxWidth: '60%' }}>{value}</span>
          </div>
        ))}
      </div>

      {error && (
        <p style={{ color: '#ef4444', fontSize: '16px', fontWeight: 700, marginBottom: '16px', textAlign: 'center' }}>
          {error}
        </p>
      )}

      <button
        onClick={handleConfirm}
        disabled={loading}
        style={{
          width: '100%',
          background: loading ? '#e5e7eb' : 'linear-gradient(135deg, #15803d, #16a34a)',
          color: loading ? '#9ca3af' : '#fff',
          border: 'none',
          cursor: loading ? 'not-allowed' : 'pointer',
          padding: '18px',
          borderRadius: '16px',
          fontFamily: "'Plus Jakarta Sans', sans-serif",
          fontWeight: 800,
          fontSize: 'clamp(16px, 4vw, 20px)',
          boxShadow: loading ? 'none' : '0 8px 32px rgba(21,128,61,0.4)',
          transition: 'all 0.2s',
        }}
      >
        {loading ? '⏳ Placing order...' : '✅ Place Order'}
      </button>
    </div>
  )
}
