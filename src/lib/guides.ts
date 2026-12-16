// Wholesale buying guides — informational content for Indian retailers.
export interface Guide {
  slug: string
  title: string
  metaTitle: string
  metaDescription: string
  updated: string
  readMins: number
  intro: string
  sections: { heading: string; body: string[] }[]
  relatedCategories: { name: string; href: string }[]
}

export const GUIDES: Guide[] = [
  {
    slug: 'wholesale-buying-terms-explained',
    title: 'Wholesale Buying Terms Explained',
    metaTitle: 'Wholesale Buying Terms Explained: MOQ, Per-Dozen, GST | Vasu Traders',
    metaDescription: 'New to wholesale buying? MOQ, per-dozen pricing, carton slabs, GST invoices and trade credit explained simply for Indian retailers.',
    updated: 'December 2026',
    readMins: 5,
    intro: 'Walk into any wholesale market — Siyaganj in Indore, Sadar Bazaar in Delhi, Burrabazar in Kolkata — and you will hear terms nobody explained to you when you decided to become a retailer. This guide decodes the vocabulary of Indian wholesale buying so you negotiate confidently and compare quotes correctly.',
    sections: [
      {
        heading: 'MOQ — Minimum Order Quantity',
        body: [
          'MOQ is the smallest quantity a wholesaler will sell in one go. It exists because picking, packing and invoicing 2 units costs the same as packing 200 — the economics only work above a floor.',
          'MOQs are usually quoted per SKU (one product design) or per carton. At Vasu Traders most products have a low, clearly stated MOQ so new stores can start small and reorder what actually sells.',
          'Negotiation tip: if a MOQ is above your budget, ask whether mixed cartons are possible — many wholesalers allow mixing designs or sizes within one category to hit the minimum.',
        ],
      },
      {
        heading: 'Per-dozen and per-piece pricing',
        body: [
          'Indian wholesale trade traditionally quotes per dozen (12 pieces) for items like playing cards, balloons and toothbrushes, and per-piece or per-pack for larger goods.',
          'When comparing two suppliers, convert everything to a per-piece landed cost: quoted price ÷ pieces per unit of sale, plus transport. A ₹192/doz quote and a ₹17/pc quote are nearly the same price — but not exactly, once you do the division.',
          'Also watch the pack configuration: "3 pcs packing" or "single piece packing" changes what the customer buys off your shelf and what margin you make per sale.',
        ],
      },
      {
        heading: 'Carton slabs and volume pricing',
        body: [
          'Most wholesalers publish slab rates: one price at 1 carton, a sharper rate at 5 cartons, sharper again at 25. The rate drop at each slab is your real margin opportunity.',
          'The discipline that pays: buy your proven sellers in slab quantities and your untested items at MOQ. Review every 30 days and shift budget toward what moved.',
        ],
      },
      {
        heading: 'GST invoice — why you should always take one',
        body: [
          'A GST-registered wholesaler issues a tax invoice with their GSTIN (Vasu Traders: 23ABRPN2594A1ZO). If you are GST-registered, input credit on your purchases reduces your effective cost.',
          'An invoice also proves your supply chain — useful for loan applications, market-linkage programmes and resolving disputes. Never buy "kaccha" (without bill) just to save a few percent; the compliance risk costs more later.',
        ],
      },
      {
        heading: 'Transport and landed cost',
        body: [
          'Wholesale prices are almost always ex-warehouse or "FOR Indore". Transport is yours. For light, compact goods (playing cards, balloons) freight is small per unit; for heavy goods it can change your supplier choice.',
          'Ask your transporter about shared/parcel loads versus full truckloads, and always insure fragile goods like glass marbles.',
        ],
      },
      {
        heading: 'How to place a wholesale order with Vasu Traders',
        body: [
          'Orders are placed through direct discussion — WhatsApp or phone. Tell us the category, quantity and your delivery city, and you get rates the same day.',
          'WhatsApp: +91 94250 73114. We are in Siyaganj Main Road, Indore — open Monday to Saturday, 10 AM to 7 PM.',
        ],
      },
    ],
    relatedCategories: [
      { name: 'Playing Cards', href: '/catalog/c/playing-cards' },
      { name: 'Party Balloons', href: '/catalog/c/party-balloons' },
      { name: 'General Goods', href: '/catalog/c/general-goods' },
    ],
  },
  {
    slug: 'playing-cards-buying-guide-for-retailers',
    title: 'Playing Cards Buying Guide for Retailers',
    metaTitle: 'Playing Cards Buying Guide for Retailers | Vasu Traders Indore',
    metaDescription: 'Paper vs plastic playing cards, price bands, what sells fastest in Indian retail, and how to stock playing cards wholesale without dead inventory.',
    updated: 'December 2026',
    readMins: 6,
    intro: 'Playing cards are one of the most reliable counter-sale products in Indian general retail: small, light, non-perishable, and demanded year-round with a massive Diwali spike. But the range is wider than new retailers expect — paper versus plastic, ₹130 decks to ₹600 decks, marked magic decks — and stocking the wrong mix creates dead inventory. Here is how to buy playing cards wholesale with confidence.',
    sections: [
      {
        heading: 'Paper vs plastic — the decision that matters most',
        body: [
          'Paper (plastic-coated) playing cards: ₹130–250 per dozen wholesale. Cheap enough for impulse counter sales, but they wear, stain and bend after a few weeks of heavy play. Best for general stores, sweet shops and gift bundling.',
          '100% plastic playing cards: ₹350–600 per dozen wholesale. Wipe-clean, near-unbreakable, last years under daily play. Rummy clubs, card rooms and serious home players specifically ask for plastic. Best for sports shops, game stores and anywhere regular players shop.',
          'A useful rule: stock both. Paper decks near the counter for impulse buys, a small plastic section for the customer who says "the cheap ones tear in a week".',
        ],
      },
      {
        heading: 'Brands and what they mean on the shelf',
        body: [
          'Established names — Rado, Lancer, London 555 and similar — are recognised by players and move without explanation. The brand does the selling.',
          'Rado Premier 3-pcs sets (three decks in a rigid PVC container) sell strongly as gift purchases — price them as a premium shelf item.',
          'Marked playing cards (for magicians and card-trick performers) are a niche but loyal category; stock one or two SKUs and let hobbyists find them.',
        ],
      },
      {
        heading: 'How many to stock and when to reorder',
        body: [
          'A starting mix for a general store: 4–6 dozen paper decks (mixed brands), 1–2 dozen plastic decks, 1 marked deck. That is a single modest order — see what moves in 30 days.',
          'Reorder your fastest brand in carton quantities for the slab rate. Diwali buyers should place wholesale orders by early September; wedding-season gifting peaks through December.',
        ],
      },
      {
        heading: 'Check before you pay',
        body: [
          'Deck count: 52 cards + jokers — confirm packing type (single cello wrap vs 3-pcs rigid container)',
          'Card size: 57×89 mm poker size is standard; anything smaller needs a specific customer ask',
          'Finish: smooth even surfaces shuffle better — reject visibly warped or sticky-print decks',
          'GST invoice with the wholesaler\'s GSTIN — it is your purchase-paper trail and input credit',
        ],
      },
    ],
    relatedCategories: [
      { name: 'Playing Cards', href: '/catalog/c/playing-cards' },
      { name: 'Poker Chips', href: '/catalog/c/poker-chips' },
      { name: 'Wholesale Buying Terms', href: '/guides/wholesale-buying-terms-explained' },
    ],
  },
  {
    slug: 'latex-vs-foil-balloons',
    title: 'Latex vs Foil Balloons: A Retailer\'s Guide',
    metaTitle: 'Latex vs Foil Balloons: What Retailers Should Stock | Vasu Traders',
    metaDescription: 'Latex or foil balloons? Float times, margins, seasonal demand and pack sizes — a practical wholesale stocking guide for Indian party retailers and decorators.',
    updated: 'December 2026',
    readMins: 4,
    intro: 'Balloons are the highest-frequency celebration product in India — birthdays, weddings, festivals, shop openings, political events. For a retailer or a first-time balloon decorator, the stocking question is always the same: latex or foil? The answer is both, in the right ratio.',
    sections: [
      {
        heading: 'Latex balloons — the volume product',
        body: [
          'Cheapest per piece, sold in packs of 25/50/100, and the default choice for decorators filling ceilings, arches and columns. Float time is 8–24 hours untreated — customers accept this because the price is right.',
          'Assorted colour packs outsell single colours in general retail. Jewel-tone and pastel assorted packs have become the decorator favourites.',
        ],
      },
      {
        heading: 'Metallic foil balloons — the margin product',
        body: [
          'Foil (mylar) balloons hold shape for days to weeks, carry numbers, letters and character shapes, and command much higher per-piece prices. Number foil balloons for birthdays are the single best-selling foil SKU in most party shops.',
          'Stock a small curated range: 0–9 numbers, HAPPY BIRTHDAY letter sets, hearts and stars. Foil does not need the depth that latex needs — it needs the right SKUs.',
        ],
      },
      {
        heading: 'The stocking ratio that works',
        body: [
          'For general retail: roughly 70% latex assorted packs, 30% foil numbers/letters. Decorators buy latex by the hundred; walk-in birthday customers grab foil numbers off the shelf.',
          'Peak demand: the Nov–Feb wedding season, Valentine week (hearts and reds), New Year, and the May–Jun summer birthday stretch. Order wholesale stock 3–4 weeks before each peak.',
        ],
      },
      {
        heading: 'Buying tips',
        body: [
          'Check pack counts on the carton — 25/50/100 pcs are standard trade units',
          'Latex storage: keep away from sunlight and sharp corners; latex has a shelf life of 1–2 years',
          'Foil balloons store flat and last indefinitely — foil overstock is not dead stock',
          'Ask about assorted-pack composition when comparing quotes — colour mix differs between brands',
        ],
      },
    ],
    relatedCategories: [
      { name: 'Party Balloons', href: '/catalog/c/party-balloons' },
      { name: 'General Goods', href: '/catalog/c/general-goods' },
      { name: 'Wholesale Buying Terms', href: '/guides/wholesale-buying-terms-explained' },
    ],
  },
  {
    slug: 'starting-a-general-store-wholesale-guide',
    title: 'Starting a General Store: The Wholesale Buying Guide',
    metaTitle: 'Starting a General Store: Wholesale Buying Guide | Vasu Traders',
    metaDescription: 'First wholesale order for a new general store? Category mix, working capital, ordering discipline and supplier relationships — a practical guide.',
    updated: 'December 2026',
    readMins: 6,
    intro: 'Every year thousands of new general stores open across India — and a large share struggle not because of location or effort, but because the first wholesale order was wrong: too much of what doesn\'t move, too little of what does. This guide is about getting the first six months of buying right.',
    sections: [
      {
        heading: 'Split your capital three ways',
        body: [
          '60% to proven fast-movers: the categories every general store needs — stationery, household consumables, celebration goods, everyday play items.',
          '25% to seasonal bets: stock timed to the festival or school calendar (Diwali gifting, school reopening, summer toys). Time these orders 3–4 weeks early.',
          '15% to experiments: new products on small quantities. Every established store\'s bestseller was once someone\'s experiment.',
        ],
      },
      {
        heading: 'Buy small, review fast, reorder deep',
        body: [
          'The cardinal error of new stores: loading up on a good-looking product line before knowing your catchment. Buy MOQ-level quantities of anything untested.',
          'Give each product 30 days on the shelf, then be honest: reorder the movers in slab quantities, quietly drop the dead items. Working capital locked in dead stock is the most expensive inventory you own.',
        ],
      },
      {
        heading: 'Choose suppliers who make reordering easy',
        body: [
          'A good wholesaler is a supply partner, not a one-time transaction: same-day rate quotes on WhatsApp, low MOQs so you can test, GST invoices for your accounts, and consistent stock so your customers stop hearing "not available".',
          'Keep two suppliers per major category — a primary and a backup. Markets run out; your shelf should not.',
        ],
      },
      {
        heading: 'Categories that suit new general stores',
        body: [
          'Playing cards and celebration goods: light stock, small capital, fast rotation, strong festival spikes',
          'Party balloons: highest-frequency celebration product, tiny storage footprint',
          'Stationery and tapes: constant demand from schools and offices',
          'Toys and marbles (kanche): strong summer-vacation and mela demand in semi-urban catchments',
        ],
      },
      {
        heading: 'Your first order with Vasu Traders',
        body: [
          'Tell us your store type and budget on WhatsApp (+91 94250 73114) and we will suggest a starter mix from our catalog — low MOQs, GST invoice, pan-India delivery from Indore.',
          'After 30 days, reorder what moved. Most of our long-term retail customers started exactly this way.',
        ],
      },
    ],
    relatedCategories: [
      { name: 'General Goods', href: '/catalog/c/general-goods' },
      { name: 'Playing Cards', href: '/catalog/c/playing-cards' },
      { name: 'Party Balloons', href: '/catalog/c/party-balloons' },
    ],
  },
]

export function getGuideBySlug(slug: string): Guide | undefined {
  return GUIDES.find(g => g.slug === slug)
}
