import { NextRequest, NextResponse } from 'next/server'
import { fetchOrders, updateOrderStatus } from '@/lib/supabase/orders'
import {
  isRazorpayEnabled,
  verifyPaymentSignature,
  fetchRazorpayPayment,
} from '@/lib/razorpay'

export async function POST(req: NextRequest) {
  try {
    if (!isRazorpayEnabled()) {
      return NextResponse.json({ error: 'Payments not enabled' }, { status: 503 })
    }

    const {
      order_db_id,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = await req.json()

    if (!order_db_id || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json({ error: 'Missing payment fields' }, { status: 400 })
    }

    // 1. Signature check (HMAC SHA256 with the key secret)
    const valid = verifyPaymentSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature)
    if (!valid) {
      console.error('Payment signature mismatch:', order_db_id, razorpay_payment_id)
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
    }

    // 2. Double-check with Razorpay API: payment exists, belongs to the order, and is captured
    const payment = await fetchRazorpayPayment(razorpay_payment_id)
    if (payment.order_id !== razorpay_order_id || payment.status !== 'captured') {
      console.error('Payment verification failed at Razorpay:', razorpay_payment_id, payment.status)
      return NextResponse.json({ error: 'Payment not captured' }, { status: 400 })
    }

    // 3. Mark the order as advance-paid (status is a free string shown in the admin orders list)
    await updateOrderStatus(
      order_db_id,
      `Advance paid — ₹${Math.round(payment.amount / 100)} (pyt ${razorpay_payment_id})`
    )

    return NextResponse.json({
      ok: true,
      payment_id: razorpay_payment_id,
      amount_paid: payment.amount,
    })
  } catch (err) {
    console.error('Payment verify failed:', err)
    return NextResponse.json({ error: 'Payment verification failed' }, { status: 500 })
  }
}
