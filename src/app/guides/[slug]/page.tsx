import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { GUIDES, getGuideBySlug } from '@/lib/guides'

interface Props {
  params: Promise<{ slug: string }>
}

export function generateStaticParams() {
  return GUIDES.map(g => ({ slug: g.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const guide = getGuideBySlug(slug)
  if (!guide) return { title: 'Not Found' }
  return {
    title: guide.metaTitle,
    description: guide.metaDescription,
    alternates: { canonical: `https://www.vasutraders.com/guides/${slug}` },
    openGraph: {
      title: guide.metaTitle,
      description: guide.metaDescription,
      url: `https://www.vasutraders.com/guides/${slug}`,
      type: 'article',
    },
  }
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params
  const guide = getGuideBySlug(slug)
  if (!guide) notFound()

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: guide.title,
    description: guide.metaDescription,
    dateModified: guide.updated,
    author: { '@type': 'Organization', name: 'Vasu Traders' },
    publisher: { '@type': 'Organization', name: 'Vasu Traders' },
    mainEntityOfPage: `https://www.vasutraders.com/guides/${guide.slug}`,
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <div style={{ maxWidth: '820px', margin: '0 auto', padding: '24px 20px' }}>
        <nav aria-label="Breadcrumb" style={{ display: 'flex', gap: '6px', fontSize: '13px', color: '#9ca3af', marginBottom: '20px', flexWrap: 'wrap' }}>
          <Link href="/" style={{ color: '#B91C1C', fontWeight: 600, textDecoration: 'none' }}>Home</Link>
          <span>/</span>
          <Link href="/guides" style={{ color: '#B91C1C', fontWeight: 600, textDecoration: 'none' }}>Guides</Link>
          <span>/</span>
          <span style={{ color: '#374151' }}>{guide.title}</span>
        </nav>

        <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 'clamp(1.9rem, 5vw, 2.6rem)', color: '#1a1a1a', margin: '0 0 10px', letterSpacing: '1px', lineHeight: 1.15 }}>
          {guide.title}
        </h1>
        <p style={{ color: '#9ca3af', fontSize: '13px', margin: '0 0 20px' }}>
          Updated {guide.updated} · {guide.readMins} min read · By Vasu Traders, Indore
        </p>
        <p style={{ fontSize: '16px', color: '#1a1a1a', lineHeight: 1.7, fontWeight: 500, margin: '0 0 24px', borderLeft: '3px solid #B91C1C', paddingLeft: '16px' }}>
          {guide.intro}
        </p>

        {guide.sections.map((s, i) => (
          <section key={s.heading} style={{ marginBottom: '28px' }}>
            <h2 style={{ fontSize: '20px', color: '#0B2748', margin: '0 0 12px', fontWeight: 700 }}>
              {i + 1}. {s.heading}
            </h2>
            {s.body.map((para, j) => (
              <p key={j} style={{ fontSize: '15px', color: '#3a4a5e', lineHeight: 1.75, margin: '0 0 12px' }}>
                {para}
              </p>
            ))}
          </section>
        ))}

        <div style={{ background: '#FEF2F2', borderRadius: '12px', padding: '22px', border: '1px solid #FECACA', margin: '28px 0' }}>
          <h3 style={{ fontSize: '16px', color: '#1a1a1a', margin: '0 0 10px', fontWeight: 700 }}>
            Buying {guide.relatedCategories[0]?.name ?? 'products'} wholesale?
          </h3>
          <p style={{ color: '#6b7280', fontSize: '14px', margin: '0 0 14px' }}>
            Vasu Traders, Indore — 20+ years in wholesale. GST invoice, pan-India delivery, rates the same day.
          </p>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {guide.relatedCategories.map(rc => (
              <Link
                key={rc.href}
                href={rc.href}
                style={{ background: '#B91C1C', color: '#fff', fontWeight: 700, fontSize: '13px', padding: '9px 18px', borderRadius: '8px', textDecoration: 'none' }}
              >
                {rc.name} →
              </Link>
            ))}
          </div>
        </div>

        <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: '20px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
          <Link href="/guides" style={{ color: '#B91C1C', fontWeight: 700, fontSize: '14px', textDecoration: 'none' }}>
            ← All buying guides
          </Link>
          <Link href="/catalog" style={{ color: '#B91C1C', fontWeight: 700, fontSize: '14px', textDecoration: 'none' }}>
            Browse the catalog →
          </Link>
        </div>
      </div>
    </>
  )
}
