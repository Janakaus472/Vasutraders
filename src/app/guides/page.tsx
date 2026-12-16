import type { Metadata } from 'next'
import Link from 'next/link'
import { GUIDES } from '@/lib/guides'

export const metadata: Metadata = {
  title: 'Wholesale Buying Guides for Retailers | Vasu Traders Indore',
  description: 'Practical wholesale buying guides for Indian retailers: MOQ and trade terms explained, playing cards buying guide, latex vs foil balloons, and starting a general store.',
  alternates: { canonical: 'https://www.vasutraders.com/guides' },
  openGraph: {
    title: 'Wholesale Buying Guides for Retailers | Vasu Traders',
    description: 'Practical wholesale buying guides for Indian retailers — from MOQ and GST invoices to stocking playing cards and balloons.',
    url: 'https://www.vasutraders.com/guides',
  },
}

export default function GuidesPage() {
  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '24px 20px' }}>
      <nav aria-label="Breadcrumb" style={{ display: 'flex', gap: '6px', fontSize: '13px', color: '#9ca3af', marginBottom: '24px' }}>
        <Link href="/" style={{ color: '#B91C1C', fontWeight: 600, textDecoration: 'none' }}>Home</Link>
        <span>/</span>
        <span style={{ color: '#374151' }}>Guides</span>
      </nav>

      <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 'clamp(1.9rem, 5vw, 2.8rem)', color: '#1a1a1a', margin: '0 0 12px', letterSpacing: '1px', lineHeight: 1.1 }}>
        Wholesale Buying Guides for Indian Retailers
      </h1>
      <p style={{ fontSize: '15px', color: '#4b5563', lineHeight: 1.7, maxWidth: '720px', margin: '0 0 32px' }}>
        Practical, no-fluff guides from the Vasu Traders counter in Indore — 20+ years of wholesale trade written down: how the trade works, what to stock, and how to buy better.
      </p>

      <div style={{ display: 'grid', gap: '16px' }}>
        {GUIDES.map(g => (
          <Link
            key={g.slug}
            href={`/guides/${g.slug}`}
            style={{ display: 'block', background: '#fff', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '22px 24px', textDecoration: 'none' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap', marginBottom: '8px' }}>
              <h2 style={{ fontSize: '18px', color: '#1a1a1a', margin: 0, fontWeight: 700 }}>{g.title}</h2>
              <span style={{ color: '#9ca3af', fontSize: '12px', whiteSpace: 'nowrap' }}>{g.readMins} min read</span>
            </div>
            <p style={{ color: '#4b5563', fontSize: '14px', lineHeight: 1.6, margin: 0 }}>{g.metaDescription}</p>
            <span style={{ color: '#B91C1C', fontWeight: 700, fontSize: '13px', display: 'inline-block', marginTop: '10px' }}>Read guide →</span>
          </Link>
        ))}
      </div>

      <div style={{ background: '#FEF2F2', borderRadius: '12px', padding: '24px', marginTop: '32px', border: '1px solid #FECACA', textAlign: 'center' }}>
        <p style={{ fontWeight: 700, fontSize: '16px', color: '#1a1a1a', margin: '0 0 8px' }}>
          Buying wholesale for your store?
        </p>
        <p style={{ color: '#6b7280', fontSize: '14px', margin: '0 0 16px' }}>
          Browse the catalog or ask us anything on WhatsApp — rates the same day.
        </p>
        <Link href="/catalog" style={{ background: 'linear-gradient(135deg, #FF6B00, #FF9A3C)', color: '#fff', fontWeight: 700, padding: '12px 28px', borderRadius: '10px', textDecoration: 'none', fontSize: '15px' }}>
          Browse All Products
        </Link>
      </div>
    </div>
  )
}
