// Per-category buying-guide content rendered on category pages.
// Purely informational, India wholesale-market focused — helps retailers buy better
// and gives the page genuine non-brand search value.

export interface CategoryGuide {
  buyerTypes: string[]
  beforeOrdering: string[]
  seasonal?: string
  cities?: string
}

export const CATEGORY_GUIDES: Record<string, CategoryGuide> = {
  'Playing Cards': {
    buyerTypes: [
      'General and stationery stores stocking fast-moving ₹150–400 decks',
      'Sweet shops and gift retailers bundling decks during Diwali',
      'Club and rummy house buyers needing durable 100% plastic cards',
      'Event organisers buying bulk decks for tournaments and giveaways',
    ],
    beforeOrdering: [
      'Paper cards (₹130–250/doz) suit high-turnover counter sales; 100% plastic (₹350–600/doz) lasts 20–30x longer for clubs and regular players',
      'Check deck size — 57×89 mm poker size is the India standard; bridge size sells in niche',
      'Plastic cards should state "100% plastic" or PVC; plastic-coated paper is a different product at a different price',
      'Sold by the dozen — confirm carton quantities for sharper slabs',
    ],
    seasonal: 'Diwali and the wedding season (Oct–Dec) drive the biggest spike; summer holidays move family and kids decks steadily.',
    cities: 'We supply playing cards wholesale to retailers in Indore, Bhopal, Mumbai, Delhi, Jaipur, Nagpur, Ahmedabad, Pune, Surat, Lucknow and across India.',
  },
  'Poker Chips': {
    buyerTypes: [
      'Game cafés and lounge startups building poker tables',
      'Gift and novelty retailers',
      'Event companies running casino-themed nights',
    ],
    beforeOrdering: [
      'Weight matters: 11.5 g composite chips are the standard; heavier clay composites suit premium sets',
      'Set sizes 200–500 pcs cover most first orders; check denomination mix included',
      'Aluminium case sets retail far better than loose chips',
    ],
    seasonal: 'New Year and festival party season (Nov–Jan) is peak; steady year-round from game cafés.',
    cities: 'Poker chips wholesale supplied to Indore, Mumbai, Delhi NCR, Bengaluru, Goa, Pune and pan-India.',
  },
  'Party Balloons': {
    buyerTypes: [
      'Balloon decorators and event planners (largest repeat buyers)',
      'Party and gift shops',
      'General stores near schools and residential areas',
    ],
    beforeOrdering: [
      'Latex balloons: cheapest, biggest volumes, 2–3 day float — ideal for decorators',
      'Metallic foil balloons: higher price point, days-to-weeks of float, better shelf display',
      'Assorted colour packs outsell single colours for general retail',
      'Check pack counts — 25/50/100 pcs packs are the standard trade units',
    ],
    seasonal: 'Peak: wedding season (Nov–Feb), Valentine week, New Year, and the birthday-gifting festival stretch. Balloons sell year-round for birthdays.',
    cities: 'Party balloons wholesale supplied to decorators and retailers in Indore, Ujjain, Bhopal, Mumbai, Delhi, Ahmedabad and across India.',
  },
  'Rubber Bands': {
    buyerTypes: [
      'Stationery and kirana stores',
      'Offices, banks and packaging units',
      'Agricultural and mandi traders',
    ],
    beforeOrdering: [
      'Size and gauge decide the buy: 1.5"–3.5" bands cover most office and packaging use',
      'Mixed-size boxes suit general retail; single-size cartons suit industrial users',
      'Quality check: bands should snap back cleanly without white stress marks',
    ],
    cities: 'Rubber bands supplied in bulk across Madhya Pradesh and pan-India.',
  },
  'Sports & Games': {
    buyerTypes: [
      'Sports and school suppliers',
      'General stores near playgrounds and academies',
      'Clubs and tournament organisers',
    ],
    beforeOrdering: [
      'Footballs and volleyballs: confirm size (5 is adult standard) and bladder type',
      'Carrom equipment sells year-round — coins, striker and powder are repeat consumables',
      'Indoor games move fastest in the winter months and school holiday stretches',
    ],
    seasonal: 'Pre-monsoon and school-reopening months (Jun–Jul) spike for schools; winter indoor-game demand rises Nov–Feb.',
    cities: 'Sports goods wholesale supplied to Indore, Bhopal, Nagpur, Jaipur, Delhi and pan-India.',
  },
  'Toothbrushes': {
    buyerTypes: [
      'Medical and surgical stores',
      'Hotels, dharamshalas and hospitality buyers',
      'General and cosmetics retailers',
    ],
    beforeOrdering: [
      'Soft bristles are the default for medical and hospitality supply',
      'Individually sleeved brushes are required by most hotel and medical buyers',
      'Case quantities drive the best per-piece rate',
    ],
    cities: 'Bulk toothbrushes supplied to medical stores and hotels across Indore, MP and pan-India.',
  },
  'Tapes': {
    buyerTypes: [
      'Stationery shops',
      'Courier and packaging businesses',
      'General stores',
    ],
    beforeOrdering: [
      'Cello tape (½", 1", 2") covers most stationery demand',
      'BOPP packing tape sells in bulk to couriers and e-commerce sellers',
      'Check micron (thickness) — low-micron tape tears during dispatch and generates complaints',
    ],
    cities: 'Wholesale tapes supplied across Indore, MP and pan-India.',
  },
  'Kanche & Glass Balls': {
    buyerTypes: [
      'Toy retailers and general stores in tier-2/3 towns',
      'Mandi and melava traders',
      'Game-zone and stall operators',
    ],
    beforeOrdering: [
      'Sizes from small (12–16 mm) to large shooter marbles — assorted packs sell best',
      'Glass quality: check for even colour and no cracks — return rates depend on it',
      'Traditional demand stays strong in rural and semi-urban markets',
    ],
    seasonal: 'Summer vacation months (Apr–Jun) and festival melas are the peak windows.',
    cities: 'Kanche and glass marbles supplied across MP and pan-India.',
  },
  'Boric Acid': {
    buyerTypes: [
      'Pest-control operators',
      'General and kirana stores',
      'Industrial and cleaning-supply buyers',
    ],
    beforeOrdering: [
      'Confirm grade and purity — household and industrial grades differ',
      'Pack sizes 50 g retail sachets to 25 kg bulk bags',
      'Demand is steady year-round with a cockroach/pest season spike in monsoon',
    ],
    cities: 'Bulk boric acid powder supplied across MP and pan-India.',
  },
  'General Goods': {
    buyerTypes: [
      'General stores and wholesalers',
      'New store owners building their first stock mix',
      'Distributors looking for add-on lines',
    ],
    beforeOrdering: [
      'Ask for the current availability list — general goods rotate with what is moving in the mandi',
      'Mixed-category cartons are ideal for first orders while you learn what sells in your catchment',
    ],
    cities: 'General goods supplied across Indore, MP and pan-India.',
  },
}

export function getGuide(categoryName: string): CategoryGuide | undefined {
  return CATEGORY_GUIDES[categoryName]
}
