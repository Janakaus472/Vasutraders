import crypto from 'crypto'

/**
 * Razorpay server helper — Model B: cart orders with online advance payment.
 * Keys live in env vars ONLY (never in code or client bundles):
 *   RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET
 *   RAZORPAY_ADVANCE_PERCENT (optional, default 25)
 */

export function isRazorpayEnabled(): boolean {
  return Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET)
}

export function getAdvancePercent(): number {
  const pct = Number(process.env.RAZORPAY_ADVANCE_PERCENT || 25)
  return pct > 0 && pct <= 100 ? pct : 25
}

export function getKeyId(): string {
  return process.env.RAZORPAY_KEY_ID || ''
}

async function razorpayFetch(path: string, method: 'GET' | 'POST', body?: unknown) {
  const auth = Buffer.from(
    `${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`
  ).toString('base64')
  const res = await fetch(`https://api.razorpay.com/v1${path}`, {
    method,
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(json?.error?.description || `Razorpay API error ${res.status}`)
  }
  return json
}

export interface RazorpayOrder {
  id: string
  amount: number
  currency: string
  status: string
}

export async function createRazorpayOrder(
  amountPaise: number,
  receipt: string,
  notes: Record<string, string>
): Promise<RazorpayOrder> {
  return razorpayFetch('/orders', 'POST', {
    amount: amountPaise,
    currency: 'INR',
    receipt,
    notes,
  }) as Promise<RazorpayOrder>
}

export async function fetchRazorpayPayment(paymentId: string) {
  return razorpayFetch(`/payments/${paymentId}`, 'GET') as Promise<{
    id: string
    status: string
    order_id: string
    amount: number
  }>
}

export function verifyPaymentSignature(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  signature: string
): boolean {
  const secret = process.env.RAZORPAY_KEY_SECRET || ''
  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex')
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature))
  } catch {
    return false
  }
}
