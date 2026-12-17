import { NextRequest, NextResponse } from 'next/server'
import { getProducts } from '@/lib/supabase/products'
import { fetchOrders } from '@/lib/supabase/orders'
import {
  isRazorpayEnabled,
  getAdvancePercent,
  getKeyId,
  createRazorpayOrder,
} from '@/lib/razorpay'

interface OrderItemRecord {
  name: string
  quantity: number
  unit: string
  product_id?: string
  variant_id?: string
}

export async function POST(req: NextRequest) {
  try {
    const { order_number } = await req.json()
    if (!order_number) {
      return NextResponse.json({ error: 'order_number required' }, { status: 400 })
    }

    if (!isRazorpayEnabled()) {
      return NextResponse.json(
        { enabled: false, error: 'Online payments are not enabled yet' },
        { status: 503 }
      )
    }

    const orders = await fetchOrders()
    const order = orders.find(o => o.order_number === order_number)
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }
    if (order.status !== 'pending') {
      return NextResponse.json(
        { error: `Order is already ${order.status}` },
        { status: 409 }
      )
    }

    // Recompute the total from the DATABASE prices — never trust client-sent amounts.
    const products = await getProducts(true)
    const items = (order.items || []) as OrderItemRecord[]
    let itemsTotal = 0
    for (const item of items) {
      const product = products.find(p => p.id === item.product_id)
      if (!product) continue
      let unitPrice = product.pricePerUnit > 0 ? product.pricePerUnit : 0
      if (item.variant_id && product.bulkVariants) {
        const variant = product.bulkVariants.find(v => v.id === item.variant_id)
        if (variant?.price != null && variant.price > 0) unitPrice = variant.price
      }
      itemsTotal += unitPrice * item.quantity
    }

    // Flat delivery charge — mirrors the client's DELIVERY_FEE
    const deliveryFee = Number(process.env.DELIVERY_FEE || 150)
    const total = itemsTotal > 0 ? itemsTotal + deliveryFee : 0

    if (total <= 0) {
      return NextResponse.json(
        { enabled: true, error: 'This order has no priced items yet. Kam will confirm the amount on WhatsApp — you can pay after confirmation.' },
        { status: 422 }
      )
    }

    const advancePercent = getAdvancePercent()
    const advanceRupees = Math.max(1, Math.ceil((total * advancePercent) / 100))
    const amountPaise = advanceRupees * 100

    const rzpOrder = await createRazorpayOrder(amountPaise, order.order_number, {
      order_number: order.order_number,
      phone: order.phone,
      locality: order.locality,
      type: 'advance',
    })

    return NextResponse.json({
      enabled: true,
      key_id: getKeyId(),
      razorpay_order_id: rzpOrder.id,
      amount: amountPaise,
      advance_rupees: advanceRupees,
      total_rupees: Math.round(total),
      advance_percent: advancePercent,
      currency: 'INR',
      order_db_id: order.id,
    })
  } catch (err) {
    console.error('Payment order creation failed:', err)
    return NextResponse.json({ error: 'Failed to create payment order' }, { status: 500 })
  }
}
