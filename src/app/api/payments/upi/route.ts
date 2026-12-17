import { NextResponse } from 'next/server'
import { getSetting } from '@/lib/supabase/settings'
import { DEFAULT_STORE_INFO, StoreInfo } from '@/types/store-info'

/** Public UPI payment config for the cart checkout. Read-only, no secrets. */
export async function GET() {
  try {
    const info = await getSetting<StoreInfo>('store_info', DEFAULT_STORE_INFO)
    const merged = { ...DEFAULT_STORE_INFO, ...info }
    const pct = Number(merged.advance_percent)
    return NextResponse.json({
      upi_id: merged.payment_upi_id || '',
      upi_name: merged.payment_upi_name || 'Vasu Traders',
      advance_percent: pct > 0 && pct <= 100 ? pct : 25,
    })
  } catch {
    return NextResponse.json({ upi_id: '', upi_name: 'Vasu Traders', advance_percent: 25 })
  }
}
