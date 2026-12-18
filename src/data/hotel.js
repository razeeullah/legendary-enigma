// @ts-check

/**
 * Typed domain data for Grand Montis Hotel, Thandiani.
 * Single source of truth for rates, occupancy, facilities, offers, FAQs, and metadata.
 */

/**
 * @typedef {Object} RoomSpec
 * @property {string} id
 * @property {string} name
 * @property {number} rate
 * @property {number | null} wasRate
 * @property {number} maxAdults
 * @property {number} maxChildren
 * @property {string} tag
 * @property {string} image
 * @property {number} width
 * @property {number} height
 * @property {string} alt
 * @property {string} shortDesc
 * @property {string} modalDesc
 * @property {string[]} features
 * @property {string} rateNote
 * @property {string} rateLabel
 */

/**
 * @typedef {Object} FilmChapter
 * @property {number} at
 * @property {string} eyebrow
 * @property {string} title
 * @property {string} copy
 * @property {string} railLabel
 * @property {string} [ctaLabel]
 * @property {string} [ctaHref]
 */

/**
 * @typedef {Object} TourStop
 * @property {string} stop
 * @property {string} title
 * @property {string} copy
 * @property {string} railLabel
 * @property {string} [ctaLabel]
 * @property {string} [ctaHref]
 * @property {'link' | 'btn'} [ctaKind]
 */

/**
 * @typedef {Object} FacilityItem
 * @property {string} number
 * @property {string} title
 * @property {string} copy
 * @property {boolean} [wide]
 * @property {string} [image]
 * @property {number} [width]
 * @property {number} [height]
 * @property {string} [alt]
 * @property {'wifi' | 'snooker' | 'security'} [icon]
 */

/**
 * @typedef {Object} GalleryItem
 * @property {string} image
 * @property {number} width
 * @property {number} height
 * @property {string} alt
 * @property {string} label
 * @property {string} caption
 */

/**
 * @typedef {Object} OfferItem
 * @property {string} id
 * @property {string} when
 * @property {string} title
 * @property {string} recommendedRoom
 * @property {number} minNights
 * @property {string} stayIntent
 * @property {string} pricePrefix
 * @property {string} priceValue
 * @property {string} basis
 * @property {string} summary
 * @property {{ label: string, text: string }[]} bullets
 * @property {string} ctaLabel
 * @property {string} whatsappText
 */

/**
 * @typedef {Object} FaqItem
 * @property {string} question
 * @property {string} answer
 */

export const HOTEL_CONFIG = {
  brandName: 'Grand Montis',
  fullName: 'Grand Montis Hotel',
  tagline: 'Thandiani · Abbottabad',
  canonicalBase: 'https://razeeullah.github.io/grandmontishotel/',
  address: 'Main Thandiani Road, Gali Banian, Abbottabad',
  regionLabel: 'Thandiani · Abbottabad · Pakistan',
  elevationMeters: 2750,
  phoneDisplay: '+92 335 0000996',
  phoneHref: '+923350000996',
  whatsappDigits: '923350000996',
  landlineDisplay: '+92-992-862627',
  landlineHref: '+92992862627',
  email: 'info@grandmontishotel.com',
  ratingScore: '4.5',
  ratingCount: 87,
  mapsReviewsUrl:
    'https://www.google.com/maps/search/?api=1&query=Grand+Montis+Hotel+Thandiani+Abbottabad',
  mapsDirectionsUrl:
    'https://www.google.com/maps/dir/?api=1&destination=Grand+Montis+Hotel+Thandiani+Abbottabad',
  defaultWhatsAppInquiry:
    'Assalam-o-Alaikum Grand Montis, I would like to ask about a stay — please share availability and rates for my dates.',
  generalWhatsAppInquiry:
    'Assalam-o-Alaikum Grand Montis, I would like to ask about a stay.',
  shareWhatsAppText:
    'Grand Montis Hotel, Thandiani — quiet hotel in the pines above Abbottabad, rooms from Rs 9,000 per room / night. Have a look: https://razeeullah.github.io/grandmontishotel/',
};

export const PRIMARY_NAV = [
  { label: 'Rooms', href: '#rooms' },
  { label: 'Experience', href: '#film' },
  { label: 'Dining', href: '#dining' },
  { label: 'Facilities', href: '#facilities' },
  { label: 'Location', href: '#location' },
  { label: 'Contact', href: '#contact' },
];

/** @type {RoomSpec[]} */
export const ROOMS = [
  {
    id: 'standard',
    name: 'Standard Room',
    rate: 9500,
    wasRate: null,
    maxAdults: 2,
    maxChildren: 1,
    tag: 'Great value',
    image: 'assets/twin.webp',
    width: 1000,
    height: 667,
    alt: 'Standard Room balcony looking over pine-covered mountains at dusk',
    shortDesc: 'Mountain views, modern comforts.',
    modalDesc:
      'Refined comfort with elegant interiors and modern amenities, surrounded by serene mountain views — a peaceful and relaxing retreat.',
    features: [
      'Up to 2 adults · 1 child',
      'Mountain-view setting',
      'En-suite with hot shower',
      'High-speed Wi-Fi · 24/7 room service',
      'Final total incl. breakfast/taxes/extra bedding confirmed by the desk',
    ],
    rateNote:
      'Per room / night. Final total incl. breakfast, taxes & any extra bedding is confirmed by the desk.',
    rateLabel: 'Published rate · per room / night',
  },
  {
    id: 'royal',
    name: 'Royal Suite',
    rate: 9000,
    wasRate: 22000,
    maxAdults: 2,
    maxChildren: 1,
    tag: 'Special rate · save 59%',
    image: 'assets/royal.jpg',
    width: 900,
    height: 506,
    alt: 'Royal Suite opening onto a private terrace and lawn',
    shortDesc:
      'Private terrace over the lawn. Special rate, subject to availability — the desk confirms your dates.',
    modalDesc:
      'Our most private stay — the Royal Suite opens onto its own terrace over the lawn. Special rate Rs 9,000 per room / night (was Rs 22,000), subject to availability — the desk confirms your dates.',
    features: [
      'Up to 2 adults · 1 child',
      'Private terrace over the lawn',
      'En-suite with hot shower',
      'Honeymoon package available',
      'Final total incl. breakfast/taxes/extra bedding confirmed by the desk',
    ],
    rateNote:
      'Special rate per room / night, subject to availability. Final total incl. breakfast, taxes & any extra bedding is confirmed by the desk.',
    rateLabel: 'Special rate · per room / night',
  },
  {
    id: 'family',
    name: 'Family Executive',
    rate: 28000,
    wasRate: null,
    maxAdults: 2,
    maxChildren: 1,
    tag: 'For families',
    image: 'assets/family.jpg',
    width: 1920,
    height: 1080,
    alt: 'Family Executive with king bed and sitting chair',
    shortDesc:
      'Extra floor space and a separate sitting area — room to spread out, steps from DinX. Ask the desk about extra bedding.',
    modalDesc:
      'Extra floor space and a separate sitting area — room to spread out under one roof, steps from DinX. Ask the desk about extra bedding.',
    features: [
      'Up to 2 adults · 1 child',
      'Extra floor space + sitting area',
      'En-suite with hot shower',
      'Weekend Family Escape package available',
      'Final total incl. breakfast/taxes/extra bedding confirmed by the desk',
    ],
    rateNote:
      'Per room / night. Final total incl. breakfast, taxes & any extra bedding is confirmed by the desk.',
    rateLabel: 'Published rate · per room / night',
  },
  {
    id: 'deluxe',
    name: 'Deluxe Room',
    rate: 14500,
    wasRate: null,
    maxAdults: 2,
    maxChildren: 0,
    tag: 'Most booked',
    image: 'assets/deluxe.jpg',
    width: 900,
    height: 506,
    alt: 'Deluxe Room with king bed and pine forest view',
    shortDesc: 'King bed, wall of glass, pines beyond.',
    modalDesc:
      'The signature Grand Montis room — a king bed facing a full wall of glass and nothing but pines beyond it.',
    features: [
      'Up to 2 adults',
      'King bed, forest-view window',
      'En-suite with hot shower',
      'Steps from DinX Restaurant',
      'Final total incl. breakfast/taxes/extra bedding confirmed by the desk',
    ],
    rateNote:
      'Per room / night. Final total incl. breakfast, taxes & any extra bedding is confirmed by the desk.',
    rateLabel: 'Published rate · per room / night',
  },
];

export const ROOM_BY_NAME = Object.fromEntries(ROOMS.map((r) => [r.name, r]));

export const DIRECT_PERKS = [
  {
    numeral: '01',
    title: 'Confirmed directly by the front desk',
    copy: 'Room availability, final total, and advance terms are confirmed with you on WhatsApp before you travel.',
  },
  {
    numeral: '02',
    title: 'Direct date-change requests',
    copy: 'If weather or travel plans change, speak directly with the desk about adjusting your check-in.',
  },
  {
    numeral: '03',
    title: 'Special requests recorded once',
    copy: 'Extra bedding, driver accommodation, arrival time, or a DinX table are attached straight to your enquiry.',
  },
  {
    numeral: '04',
    title: 'Live road & weather guidance',
    copy: 'Message the desk before leaving Abbottabad for current road and fog conditions up to the ridge.',
  },
];

/** @type {FilmChapter[]} */
export const FILM_CHAPTERS = [
  {
    at: 0,
    eyebrow: 'Chapter 1 · The arrival',
    title: 'Arrive above the valley',
    copy: 'Red roofs, terraced lawns and the glass lift tower — the hotel from the sky, by day and lit up by night.',
    railLabel: 'Go to chapter 1, the arrival',
  },
  {
    at: 0.135,
    eyebrow: 'Chapter 2 · Welcome',
    title: 'Grand Montis, Thandiani',
    copy: 'The sign, the entrance, and the glass lift that carries you up through the pines.',
    railLabel: 'Go to chapter 2, welcome',
  },
  {
    at: 0.22,
    eyebrow: 'Chapter 3 · Dining & lawns',
    title: 'Dine with the ridge in view',
    copy: 'DinX behind glass, balconies over the forest, and the lawns as dusk settles on Thandiani.',
    railLabel: 'Go to chapter 3, dining and lawns',
  },
  {
    at: 0.33,
    eyebrow: 'Chapter 4 · Step inside',
    title: 'The welcome',
    copy: 'Check in, slow down — the lounge, the corridors, and space that feels like a mountain lodge, not a city hotel.',
    railLabel: 'Go to chapter 4, step inside',
  },
  {
    at: 0.415,
    eyebrow: 'Chapter 5 · Rooms',
    title: 'Sleep in the pines',
    copy: 'Warm rooms, deep beds and windows full of forest — made for slow mornings and cold, quiet nights.',
    railLabel: 'Go to chapter 5, rooms',
  },
  {
    at: 0.7,
    eyebrow: 'Chapter 6 · The ridge',
    title: 'Mist over Thandiani',
    copy: "Clouds roll through the valley below the hotel. This is the view Murree can't give you.",
    railLabel: 'Go to chapter 6, mist over Thandiani',
  },
  {
    at: 0.8,
    eyebrow: 'Chapter 7 · Breakfast',
    title: 'Breakfast above the clouds',
    copy: 'Chai, eggs and the whole Galyat spread out beneath your table.',
    railLabel: 'Go to chapter 7, breakfast',
  },
  {
    at: 0.915,
    eyebrow: 'Grand Montis Hotel',
    title: 'Dine above the clouds',
    copy: 'Where mountains meet unforgettable moments.',
    railLabel: 'Go to the finale',
    ctaLabel: 'Rooms from Rs 9,000',
    ctaHref: '#rooms',
  },
];

export const STAY_PILLARS_TRIO = [
  {
    eyebrow: 'Accommodation',
    title: 'Rooms in the pines',
    copy: 'Four room types, every window on the forest.',
    linkLabel: 'Choose your room →',
    href: '#rooms',
  },
  {
    eyebrow: 'Dining',
    title: 'DinX Restaurant',
    copy: 'Local and international dishes, served with the ridge in view.',
    linkLabel: 'See dining →',
    href: '#dining',
  },
  {
    eyebrow: 'Meetings',
    title: 'Gatherings that land',
    copy: 'Boardrooms to weddings, handled end to end.',
    linkLabel: 'Plan a meeting →',
    href: '#meetings',
  },
];

/** @type {TourStop[]} */
export const TOUR_STOPS = [
  {
    stop: '01 · Gardens & terraces',
    title: 'Arrive through the gardens',
    copy: 'Terraced lawns, statues, stone walls.',
    railLabel: 'Go to stop 1, gardens and terraces',
  },
  {
    stop: '02 · The glass lift',
    title: 'Rise through the pines',
    copy: 'Freestanding glass lift, bridge at the top.',
    railLabel: 'Go to stop 2, the glass lift',
  },
  {
    stop: '03 · Balconies & rooms',
    title: 'Every balcony, the forest',
    copy: 'White balconies along every floor.',
    railLabel: 'Go to stop 3, balconies and rooms',
    ctaLabel: 'See the rooms →',
    ctaHref: '#rooms',
    ctaKind: 'link',
  },
  {
    stop: '04 · Terraces at dusk',
    title: 'Dusk settles on Thandiani',
    copy: 'The terrace lights come on, one by one.',
    railLabel: 'Go to stop 4, terraces at dusk',
  },
  {
    stop: '05 · Evening lights',
    title: 'The hotel, lit for the night',
    copy: 'Warm windows on a quiet ridge.',
    railLabel: 'Go to stop 5, evening lights',
    ctaLabel: 'Rooms from Rs 9,000',
    ctaHref: '#rooms',
    ctaKind: 'btn',
  },
];

export const DINING_HIGHLIGHTS = [
  'Breakfast, lunch & dinner — buffet and à la carte',
  'Local and international dishes, quality ingredients',
  'Family and group seating, events on request',
];

export const DINING_MENU = [
  { name: 'Breakfast', note: 'Served fresh each morning overlooking the valley' },
  { name: 'Pakistani classics', note: 'Regional Galyat dishes and freshly baked breads' },
  { name: 'Continental', note: 'Grilled dishes, pastas, and family favourites' },
  { name: 'Chai & coffee', note: 'Served in the lounge or out on the lawn' },
];

export const HOSPITALITY_PILLARS = [
  {
    num: '01',
    title: 'Elegant Ambiance',
    copy: 'Warm wood, soft light, the ridge outside.',
  },
  {
    num: '02',
    title: 'Curated Cuisine',
    copy: 'Local flavours, international favourites.',
  },
  {
    num: '03',
    title: 'Exceptional Service',
    copy: 'Personal, unhurried, remembered.',
  },
];

export const EXPERIENCES = [
  {
    title: 'Evening bonfire',
    copy: 'Lit on clear evenings on the main lawn, with hot chai and open mountain skies at 2,750 m.',
    image: 'assets/bonfire.jpg',
    width: 1000,
    height: 667,
    alt: 'Bonfire on a lawn at night under a starry mountain sky',
  },
  {
    title: 'Pine forest walks',
    copy: 'Quiet trails begin right outside the property, with local trekking guides arranged on request.',
    image: 'assets/forest.jpg',
    width: 803,
    height: 490,
    alt: 'Mist rolling through pine forest on the Thandiani ridge',
  },
  {
    title: 'Dusk on the terraces',
    copy: 'Watch evening light fade across the Kashmir and Kohistan ranges from the upper lawns.',
    image: 'assets/montis-dusk.jpg',
    width: 846,
    height: 476,
    alt: 'Grand Montis Hotel at dusk, terrace lights glowing above the stone terraces',
  },
];

/** @type {FacilityItem[]} */
export const FACILITIES = [
  {
    number: '01',
    title: 'Rooms & Suites',
    copy: 'Four room categories with mountain and pine forest outlooks.',
    wide: true,
    image: 'assets/amen-suite.jpg',
    width: 1280,
    height: 720,
    alt: 'A Grand Montis suite with a dressed double bed, sofa and warm lamplight',
  },
  {
    number: '02',
    title: 'DinX Restaurant & Café',
    copy: 'Glass-walled dining room serving Pakistani and continental dishes.',
    image: 'assets/amen-dining.jpg',
    width: 1280,
    height: 720,
    alt: 'DinX Restaurant tables set before a full wall of glass over the pine forest',
  },
  {
    number: '03',
    title: 'High-Speed Wi-Fi',
    copy: 'Complimentary wireless internet across guest rooms and common areas.',
    icon: 'wifi',
  },
  {
    number: '04',
    title: '24/7 Room Service',
    copy: 'In-room dining, morning breakfast service, and late-evening tea.',
    image: 'assets/amen-breakfast.jpg',
    width: 1280,
    height: 720,
    alt: 'Breakfast served at a window table overlooking the green Thandiani valley',
  },
  {
    number: '05',
    title: 'Snooker & Billiard Room',
    copy: 'Indoor recreation room for cold or rainy mountain evenings.',
    icon: 'snooker',
  },
  {
    number: '06',
    title: 'Meeting & Event Spaces',
    copy: 'Terraces and indoor halls for corporate offsites, retreats, and weddings.',
    wide: true,
    image: 'assets/amen-events.jpg',
    width: 1280,
    height: 720,
    alt: 'Grand Montis from above — terraced lawns and red-roofed buildings ready for gatherings',
  },
  {
    number: '07',
    title: 'Complimentary On-Site Parking',
    copy: 'Private forecourt parking directly by reception, plus driver accommodation notes.',
    image: 'assets/amen-parking.jpg',
    width: 1280,
    height: 720,
    alt: 'The Grand Montis entrance forecourt with guest parking in front of the hotel',
  },
  {
    number: '08',
    title: 'Outdoor Bonfire Lawn',
    copy: 'Prepared on clear nights with seating for families and small groups.',
    image: 'assets/bonfire.jpg',
    width: 1000,
    height: 667,
    alt: 'A bonfire burning under a starry mountain sky at Grand Montis',
  },
  {
    number: '09',
    title: 'Guided Trekking Support',
    copy: 'Local trail information and guided walks arranged through the front desk.',
    image: 'assets/amen-forest.jpg',
    width: 1280,
    height: 720,
    alt: 'Pine forest trails rolling over the Thandiani ridge below the hotel',
  },
  {
    number: '10',
    title: '24/7 Property Security',
    copy: 'Staffed reception and round-the-clock perimeter monitoring.',
    icon: 'security',
  },
];

/** @type {GalleryItem[]} */
export const GALLERY = [
  {
    image: 'assets/montis-night.jpg',
    width: 1360,
    height: 769,
    alt: 'Grand Montis Hotel at night — warm lit windows and terrace lights on the dark hillside',
    label: 'Lit for the night',
    caption: 'Grand Montis at night — warm windows, terrace lights',
  },
  {
    image: 'assets/montis-day.jpg',
    width: 1360,
    height: 764,
    alt: 'Grand Montis Hotel by day above terraced gardens and flowers',
    label: 'The gardens, by day',
    caption: 'The gardens by day — terraces, flowers, red roofs',
  },
  {
    image: 'assets/montis-dusk.jpg',
    width: 846,
    height: 476,
    alt: 'Grand Montis Hotel at dusk, balconies and windows glowing',
    label: 'Dusk on the terraces',
    caption: 'Dusk on the terraces',
  },
  {
    image: 'assets/aerial.jpg',
    width: 1904,
    height: 901,
    alt: 'Aerial view of Grand Montis Hotel — red roofs, glass lift tower, terraced lawns, gazebo and pine forest',
    label: 'The hotel, from above',
    caption: 'Grand Montis from above — a majestic escape in Thandiani',
  },
  {
    image: 'assets/dining.jpg',
    width: 1368,
    height: 756,
    alt: 'DinX Restaurant interior at Grand Montis with tables by the glass wall over the pine forest',
    label: 'DinX dining',
    caption: 'DinX Restaurant',
  },
  {
    image: 'assets/royal.jpg',
    width: 900,
    height: 506,
    alt: 'Royal Suite opening onto its private terrace',
    label: 'Royal Suite',
    caption: 'Royal Suite terrace',
  },
];

export const STAY_INTENTS = [
  { id: 'leisure', label: 'Quiet mountain stay' },
  { id: 'family', label: 'Family weekend' },
  { id: 'honeymoon', label: 'Couples & honeymoon' },
  { id: 'retreat', label: 'Group, meeting or event' },
];

export const STAY_PREFERENCES = [
  { id: 'breakfast', label: 'Include breakfast quote from DinX' },
  { id: 'bonfire', label: 'Reserve evening bonfire seating' },
  { id: 'extra_bed', label: 'Ask desk about extra bedding' },
  { id: 'road_update', label: 'Send Abbottabad–Thandiani road update before arrival' },
];

/** @type {OfferItem[]} */
export const OFFERS = [
  {
    id: 'weekend-family-escape',
    when: 'Fri – Sun · Families',
    title: 'Weekend Family Escape',
    recommendedRoom: 'Family Executive',
    minNights: 2,
    stayIntent: 'family',
    pricePrefix: 'from',
    priceValue: 'Rs 56,000',
    basis:
      'Room rate for 2 nights · Family Executive at Rs 28,000 per room / night · up to 2 adults, 1 child',
    summary:
      'Two nights in the Family Executive with space for the whole family steps from DinX.',
    bullets: [
      { label: 'Price covers:', text: 'Family Executive room for 2 nights' },
      {
        label: 'Ask the desk to add/confirm:',
        text: 'meals at DinX, bonfire evening, Sunday late checkout',
      },
      {
        label: '',
        text: 'Breakfast, taxes and extra bedding confirmed in your final total',
      },
    ],
    ctaLabel: 'Select package in booking →',
    whatsappText:
      'Assalam-o-Alaikum Grand Montis,\n\nI am interested in the Weekend Family Escape — 2 nights in the Family Executive, from Rs 56,000 (room rate for 2 nights at Rs 28,000 per room / night).\n\nMy preferred dates are: \nAdults / children: \n\nPlease confirm availability, the final total, and what can be added (meals at DinX, bonfire evening, late checkout). Thank you.',
  },
  {
    id: 'honeymoon-suite',
    when: 'Couples · Any 2 nights',
    title: 'Honeymoon Suite',
    recommendedRoom: 'Royal Suite',
    minNights: 2,
    stayIntent: 'honeymoon',
    pricePrefix: 'from',
    priceValue: 'Rs 18,000',
    basis:
      'Room rate for 2 nights · Royal Suite at the Rs 9,000 special rate per room / night · subject to availability and dates',
    summary:
      'The Royal Suite with its private terrace overlooking the lawns and forest.',
    bullets: [
      {
        label: 'Price covers:',
        text: 'Royal Suite room for 2 nights at the special rate',
      },
      {
        label: 'Ask the desk to arrange/confirm:',
        text: 'breakfast on the terrace, dinner for two at DinX, bonfire seating',
      },
      {
        label: '',
        text: 'Breakfast, taxes and any extras confirmed in your final total',
      },
    ],
    ctaLabel: 'Select package in booking →',
    whatsappText:
      'Assalam-o-Alaikum Grand Montis,\n\nI am interested in the Honeymoon Suite — 2 nights in the Royal Suite, from Rs 18,000 (room rate for 2 nights at the Rs 9,000 special rate, subject to availability).\n\nMy preferred dates are: \n\nPlease confirm availability, the final total, and what can be arranged (terrace breakfast, dinner at DinX, bonfire seating). Thank you.',
  },
  {
    id: 'corporate-retreat',
    when: 'Teams · Weekdays',
    title: 'Corporate Retreat',
    recommendedRoom: 'Standard Room',
    minNights: 1,
    stayIntent: 'retreat',
    pricePrefix: 'rooms from',
    priceValue: 'Rs 9,500',
    basis:
      'Per room / night (Standard Room) · meeting space and meals quoted for your headcount and dates',
    summary:
      'Quiet mountain offsites with private meeting spaces and group DinX catering.',
    bullets: [
      {
        label: 'Price basis:',
        text: 'published room rates from Rs 9,500 per room / night',
      },
      {
        label: 'Quoted by the desk:',
        text: 'meeting space, DinX meals, bonfire evening',
      },
      {
        label: '',
        text: 'Share team size, rooms and dates for one total quote',
      },
    ],
    ctaLabel: 'Build a team quote →',
    whatsappText:
      'Assalam-o-Alaikum Grand Montis,\n\nI am interested in a Corporate Retreat. Rooms from Rs 9,500 per room / night.\n\nTeam size: \nNumber of rooms: \nPreferred dates: \n\nPlease quote meeting space, meals and the total for our group. Thank you.',
  },
];

export const MEETING_USES = [
  {
    numeral: '01',
    title: 'Corporate offsites & retreats',
    copy: 'Quiet meeting space away from the city, with DinX dining and terrace breaks.',
  },
  {
    numeral: '02',
    title: 'Weddings & private celebrations',
    copy: 'Full-property stays with DinX catering and evening bonfire seating on the lawn.',
  },
  {
    numeral: '03',
    title: 'Extended family gatherings',
    copy: 'Connected room blocks, group dining tables, and indoor snooker after dinner.',
  },
];

export const JOURNEY_LEGS = [
  {
    title: 'Islamabad → Abbottabad',
    copy: '2 to 2.5 hours via the Hazara Motorway (M-15).',
  },
  {
    title: 'Abbottabad → Thandiani',
    copy: 'Roughly 1 hour climbing Main Thandiani Road to 2,750 m.',
  },
  {
    title: 'Before you climb',
    copy: 'Message the desk before leaving Abbottabad for live road and fog updates.',
  },
];

/** @type {FaqItem[]} */
export const FAQS = [
  {
    question: 'What is the rent per day?',
    answer:
      'Standard Rs 9,500 · Deluxe Rs 14,500 · Royal Suite Rs 9,000 special rate (was Rs 22,000, subject to availability) · Family Executive Rs 28,000 — per room, per night. The desk confirms your final total on WhatsApp.',
  },
  {
    question: 'How is the road from Abbottabad?',
    answer:
      'About an hour through pine forest. Ordinary cars manage in dry weather; message us first in fog or snow.',
  },
  {
    question: 'Is there parking? What about our driver?',
    answer:
      'Yes — complimentary, on-site. Tell us about your driver when you book.',
  },
  {
    question: 'What facilities does the hotel have?',
    answer:
      'DinX restaurant, Wi-Fi, 24/7 room service, snooker room, meeting spaces, parking, bonfire, trekking, 24/7 security.',
  },
  {
    question: 'Can we book the whole place for an event?',
    answer:
      'Yes — full-property bookings with DinX catering. Send dates and headcount.',
  },
  {
    question: 'What should we pack?',
    answer:
      'Warm layers — evenings are bonfire-cold year-round. Shoes for forest walks.',
  },
  {
    question: 'How is my booking confirmed? What about advance & cancellation?',
    answer:
      'Send the WhatsApp enquiry with your dates and room. The desk confirms availability, the final total, and the advance and cancellation terms with you on WhatsApp before any payment — please ask for the terms for your dates.',
  },
  {
    question: 'Is breakfast included? What about taxes?',
    answer:
      'Rates shown are per room, per night. Breakfast, taxes and any extra bedding are confirmed by the desk in your final total before you book.',
  },
  {
    question: 'What time can we arrive / check in?',
    answer:
      'Share your expected arrival time in the enquiry and the desk will confirm check-in arrangements for your day. Message before leaving Abbottabad so the team knows you are on your way.',
  },
  {
    question: 'Visiting in winter?',
    answer:
      'Confirm the road, heating and conditions with the desk on WhatsApp before leaving Abbottabad — fog and snow can change the climb to Thandiani.',
  },
];

export const BLOG_CARDS = [
  {
    eyebrow: 'Road guide',
    title: 'The road to Thandiani',
    copy: 'Abbottabad to the ridge: timings, fog and snow, parking and packing.',
    href: 'guides/thandiani-travel-guide/',
    image: 'assets/forest.jpg',
    width: 803,
    height: 490,
    alt: 'Mist rolling through pine forest on the road to Thandiani',
  },
  {
    eyebrow: 'Best time to visit',
    title: 'Evenings by the bonfire',
    copy: 'Seasons on the ridge, and when the bonfire nights are best.',
    href: 'guides/best-time-to-visit-thandiani/',
    image: 'assets/bonfire.jpg',
    width: 1000,
    height: 667,
    alt: 'Bonfire under a starry mountain sky',
  },
  {
    eyebrow: 'Dining',
    title: 'Dinner at DinX',
    copy: 'Inside the Grand Montis kitchen.',
    href: '#dining',
    image: 'assets/dining.jpg',
    width: 1368,
    height: 756,
    alt: 'DinX Restaurant interior at Grand Montis',
  },
];

export const STORY_LINKS = [
  {
    title: 'The road to Thandiani',
    subtitle: 'Road guide & arrival tips →',
    href: 'guides/thandiani-travel-guide/',
  },
  {
    title: 'Evenings by the bonfire',
    subtitle: 'Best time to visit Thandiani →',
    href: 'guides/best-time-to-visit-thandiani/',
  },
  {
    title: 'Dinner at DinX',
    subtitle: 'Local & international menu →',
    href: '#dining',
  },
];
