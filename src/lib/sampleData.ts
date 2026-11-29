export interface DestinationRecord {
  id: string;
  slug: string;
  name: string;
  country: string;
  region: string;
  iata_city_code: string;
  tagline: string;
  description: string;
  image_url: string;
  gallery_urls: string[];
  highlights: string[];
  best_time_to_visit: string;
  sample_daily_budget: number;
  currency: string;
  latitude: number;
  longitude: number;
  is_sample: boolean;
}

export interface SampleHotelRecord {
  id: string;
  destination_id: string;
  name: string;
  city: string;
  city_code: string;
  country: string;
  address: string;
  description: string;
  star_rating: number;
  image_url: string;
  gallery_urls: string[];
  facilities: string[];
  sample_nightly_rate: number;
  currency: string;
  cancellation_policy: string;
  is_sample: true;
}

/**
 * Clearly marked Demo / Sample destinations and showcase hotels used for design preview
 * and local development when Supabase isn't seeded yet.
 * Never presented as real-time bookable inventory.
 */
export const SAMPLE_DESTINATIONS: DestinationRecord[] = [
  {
    id: '11111111-1111-4111-8111-111111111101',
    slug: 'paris-france',
    name: 'Paris',
    country: 'France',
    region: 'Western Europe',
    iata_city_code: 'PAR',
    tagline: 'Boulevard cafés, couture ateliers, and twilight along the Seine',
    description:
      'Sample destination guide: Paris pairs timeless Haussmannian architecture with intimate courtyard gardens, modern galleries, and world-renowned patisseries.',
    image_url: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1511739001486-6bfe10ce785f?auto=format&fit=crop&w=1200&q=80',
    ],
    highlights: ['Le Marais boutiques', "Musée d'Orsay & Louvre", 'Private Seine river cruise', 'Saint-Germain bistros'],
    best_time_to_visit: 'April – June, September – October',
    sample_daily_budget: 340,
    currency: 'USD',
    latitude: 48.8566,
    longitude: 2.3522,
    is_sample: true,
  },
  {
    id: '11111111-1111-4111-8111-111111111102',
    slug: 'amalfi-coast-italy',
    name: 'Amalfi Coast',
    country: 'Italy',
    region: 'Mediterranean',
    iata_city_code: 'NAP',
    tagline: 'Sunlit cliffside villas, lemon groves, and Tyrrhenian horizons',
    description:
      'Sample destination guide: Dramatic pastel villages cling above turquoise coves from Positano to Ravello, offering slow coastal elegance and sea-to-table dining.',
    image_url: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1534113414509-0eec2bfb493f?auto=format&fit=crop&w=1200&q=80',
    ],
    highlights: ['Positano cliff terraces', 'Ravello Villa Cimbrone', 'Capri boat charter', 'Artisanal limoncello estates'],
    best_time_to_visit: 'May – September',
    sample_daily_budget: 390,
    currency: 'USD',
    latitude: 40.6333,
    longitude: 14.6029,
    is_sample: true,
  },
  {
    id: '11111111-1111-4111-8111-111111111103',
    slug: 'kyoto-japan',
    name: 'Kyoto',
    country: 'Japan',
    region: 'East Asia',
    iata_city_code: 'OSA',
    tagline: 'Cherry blossom canals, cedar sanctuaries, and quiet kaiseki craft',
    description:
      "Sample destination guide: Japan's cultural capital blends centuries-old Zen gardens and lantern-lit Gion alleys with refined ryokan hospitality.",
    image_url: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?auto=format&fit=crop&w=1200&q=80',
    ],
    highlights: ['Arashiyama bamboo grove', 'Fushimi Inari at dawn', 'Tea ceremony in Uji', "Philosopher's Path blossoms"],
    best_time_to_visit: 'March – May, October – November',
    sample_daily_budget: 295,
    currency: 'USD',
    latitude: 35.0116,
    longitude: 135.7681,
    is_sample: true,
  },
  {
    id: '11111111-1111-4111-8111-111111111104',
    slug: 'new-york-usa',
    name: 'New York City',
    country: 'United States',
    region: 'North America',
    iata_city_code: 'NYC',
    tagline: 'Penthouse skylines, SoHo galleries, and late-night jazz lounges',
    description:
      'Sample destination guide: From Central Park morning strolls to West Village tasting menus and world-class theater, New York delivers iconic metropolitan energy.',
    image_url: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1534430480872-3498386e7856?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1485871981521-5b1fd3805eee?auto=format&fit=crop&w=1200&q=80',
    ],
    highlights: ['SoHo cast-iron district', 'Metropolitan Museum of Art', 'West Village dining', 'Central Park carriage paths'],
    best_time_to_visit: 'April – June, September – December',
    sample_daily_budget: 420,
    currency: 'USD',
    latitude: 40.7128,
    longitude: -74.006,
    is_sample: true,
  },
  {
    id: '11111111-1111-4111-8111-111111111105',
    slug: 'santorini-greece',
    name: 'Santorini',
    country: 'Greece',
    region: 'Mediterranean',
    iata_city_code: 'JTR',
    tagline: 'Caldera infinity pools, rose-gold sunsets, and volcanic vineyards',
    description:
      'Sample destination guide: Whitewashed suites carved into Aegean cliffs offer serene privacy, crisp Assyrtiko tastings, and unforgettable twilight views.',
    image_url: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?auto=format&fit=crop&w=1200&q=80',
    ],
    highlights: ['Oia caldera sunset', 'Private catamaran sail', 'Volcanic wine tasting', 'Fira cliffside walk'],
    best_time_to_visit: 'May – October',
    sample_daily_budget: 360,
    currency: 'USD',
    latitude: 36.3932,
    longitude: 25.4615,
    is_sample: true,
  },
  {
    id: '11111111-1111-4111-8111-111111111106',
    slug: 'cape-town-south-africa',
    name: 'Cape Town',
    country: 'South Africa',
    region: 'Southern Africa',
    iata_city_code: 'CPT',
    tagline: 'Table Mountain panoramas, coastal drives, and Winelands estates',
    description:
      'Sample destination guide: A breathtaking meeting of ocean and mountain, Cape Town combines world-class vineyards, boutique waterfront stays, and dramatic coastal scenery.',
    image_url: 'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1576485375217-d6a95e34d043?auto=format&fit=crop&w=1200&q=80',
    ],
    highlights: ['Table Mountain cableway', "Chapman's Peak Drive", 'Franschhoek wine valley', 'Clifton & Camps Bay'],
    best_time_to_visit: 'November – March',
    sample_daily_budget: 240,
    currency: 'USD',
    latitude: -33.9249,
    longitude: 18.4241,
    is_sample: true,
  },
  {
    id: '11111111-1111-4111-8111-111111111107',
    slug: 'dubai-uae',
    name: 'Dubai',
    country: 'United Arab Emirates',
    region: 'Middle East',
    iata_city_code: 'DXB',
    tagline: 'Emirates flagship hub, Palm Jumeirah resorts, and desert twilight safaris',
    description:
      'Sample destination guide: Connected globally via Emirates (DXB), Dubai blends futuristic skyline architecture, Al Fahidi heritage courtyards, and Arabian desert retreats.',
    image_url: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=1200&q=80',
    ],
    highlights: ['Burj Khalifa & Downtown', 'Al Fahidi Historic District', 'Palm Jumeirah waterfront', 'Desert conservation camp'],
    best_time_to_visit: 'November – March',
    sample_daily_budget: 380,
    currency: 'USD',
    latitude: 25.2048,
    longitude: 55.2708,
    is_sample: true,
  },
  {
    id: '11111111-1111-4111-8111-111111111108',
    slug: 'lahore-islamabad-pakistan',
    name: 'Lahore & Islamabad',
    country: 'Pakistan',
    region: 'South Asia',
    iata_city_code: 'ISB',
    tagline: 'Mughal gardens, Margalla Hills vistas, and PIA gateway cities',
    description:
      'Sample destination guide: Served by Pakistan International Airlines (PIA) and Gulf carriers through ISB, LHE, and KHI, pairing Lahore’s Badshahi heritage with Islamabad’s green foothills.',
    image_url: 'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1622547748225-3fc4abd2cca0?auto=format&fit=crop&w=1200&q=80',
    ],
    highlights: ['Badshahi Mosque & Lahore Fort', 'Faisal Mosque & Margalla Hills', 'Walled City food street', 'Lok Virsa cultural museum'],
    best_time_to_visit: 'October – March',
    sample_daily_budget: 145,
    currency: 'USD',
    latitude: 33.6844,
    longitude: 73.0479,
    is_sample: true,
  },
  {
    id: '11111111-1111-4111-8111-111111111109',
    slug: 'new-delhi-mumbai-india',
    name: 'New Delhi & Mumbai',
    country: 'India',
    region: 'South Asia',
    iata_city_code: 'DEL',
    tagline: 'Sandstone heritage boulevards, Marine Drive, and culinary ateliers',
    description:
      'Sample destination guide: Major aviation gateways DEL and BOM connect India’s historic Mughal monuments and Lutyens gardens with Mumbai’s coastal Art Deco waterfront.',
    image_url: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1529253355930-ddbe423a2ac7?auto=format&fit=crop&w=1200&q=80',
    ],
    highlights: ["Humayun's Tomb & Old Delhi", 'Marine Drive & Colaba', 'Lodhi Art District', 'Spice & tea tastings'],
    best_time_to_visit: 'October – March',
    sample_daily_budget: 185,
    currency: 'USD',
    latitude: 28.6139,
    longitude: 77.209,
    is_sample: true,
  },
];

export const SAMPLE_HOTELS: SampleHotelRecord[] = [
  {
    id: '22222222-2222-4222-8222-222222222201',
    destination_id: '11111111-1111-4111-8111-111111111101',
    name: 'Maison Lumière Vendôme (Sample Showcase)',
    city: 'Paris',
    city_code: 'PAR',
    country: 'France',
    address: '14 Rue de la Paix, 75002 Paris (Sample Address)',
    description:
      'Demo/Sample showcase property illustrating boutique Parisian suite styling. Use live hotel search for real-time bookable inventory.',
    star_rating: 5.0,
    image_url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
    ],
    facilities: ['Spa & Hammam', 'Rooftop Salon', 'Concierge', 'Airport Transfer', 'High-Speed Wi-Fi'],
    sample_nightly_rate: 540,
    currency: 'USD',
    cancellation_policy: 'Sample showcase only — live cancellation terms come from Amadeus Hotel API.',
    is_sample: true,
  },
  {
    id: '22222222-2222-4222-8222-222222222202',
    destination_id: '11111111-1111-4111-8111-111111111102',
    name: 'Villa Rosa Ravello (Sample Showcase)',
    city: 'Ravello',
    city_code: 'NAP',
    country: 'Italy',
    address: 'Via San Giovanni del Toro 28, Ravello (Sample Address)',
    description:
      'Demo/Sample showcase property overlooking the Amalfi cliffs. Live room availability requires Amadeus hotel provider credentials.',
    star_rating: 5.0,
    image_url: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80',
    ],
    facilities: ['Infinity Pool', 'Sea Terrace', 'Private Beach Club', 'Fine Dining', 'Valet'],
    sample_nightly_rate: 610,
    currency: 'USD',
    cancellation_policy: 'Sample showcase only — live cancellation terms come from Amadeus Hotel API.',
    is_sample: true,
  },
  {
    id: '22222222-2222-4222-8222-222222222203',
    destination_id: '11111111-1111-4111-8111-111111111103',
    name: 'Sakura Courtyard Ryokan (Sample Showcase)',
    city: 'Kyoto',
    city_code: 'OSA',
    country: 'Japan',
    address: 'Higashiyama Ward, Kyoto (Sample Address)',
    description:
      'Demo/Sample showcase property highlighting serene Kyoto garden suites and private cedar soaking tubs.',
    star_rating: 4.8,
    image_url: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80',
    ],
    facilities: ['Private Onsen', 'Kaiseki Breakfast', 'Zen Garden', 'Tea Lounge', 'Concierge'],
    sample_nightly_rate: 430,
    currency: 'USD',
    cancellation_policy: 'Sample showcase only — live cancellation terms come from Amadeus Hotel API.',
    is_sample: true,
  },
  {
    id: '22222222-2222-4222-8222-222222222204',
    destination_id: '11111111-1111-4111-8111-111111111104',
    name: 'The Crosby Rose Hotel (Sample Showcase)',
    city: 'New York',
    city_code: 'NYC',
    country: 'United States',
    address: '88 Mercer St, SoHo, New York (Sample Address)',
    description:
      'Demo/Sample showcase property in SoHo Manhattan. Live hotel inventory is fetched exclusively via the accommodation API.',
    star_rating: 4.9,
    image_url: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80',
    ],
    facilities: ['Fitness Studio', 'Cocktail Conservatory', '24h Room Service', 'Pet Friendly'],
    sample_nightly_rate: 495,
    currency: 'USD',
    cancellation_policy: 'Sample showcase only — live cancellation terms come from Amadeus Hotel API.',
    is_sample: true,
  },
  {
    id: '22222222-2222-4222-8222-222222222205',
    destination_id: '11111111-1111-4111-8111-111111111107',
    name: 'Al Qasr Mirage Resort (Sample Showcase)',
    city: 'Dubai',
    city_code: 'DXB',
    country: 'United Arab Emirates',
    address: 'Jumeirah Crescent, Dubai (Sample Address)',
    description:
      'Demo/Sample showcase property in Dubai near the Emirates hub (DXB). Use live hotel search for real-time bookable inventory.',
    star_rating: 5.0,
    image_url: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80',
    ],
    facilities: ['Private Beach', 'Rooftop Lounge', 'Chauffeur Transfer', 'Desert Concierge', 'Spa'],
    sample_nightly_rate: 520,
    currency: 'USD',
    cancellation_policy: 'Sample showcase only — live cancellation terms come from Amadeus Hotel API.',
    is_sample: true,
  },
  {
    id: '22222222-2222-4222-8222-222222222206',
    destination_id: '11111111-1111-4111-8111-111111111108',
    name: 'Margalla Heritage Suites (Sample Showcase)',
    city: 'Islamabad',
    city_code: 'ISB',
    country: 'Pakistan',
    address: 'Hill Road, Sector F-6, Islamabad (Sample Address)',
    description:
      'Demo/Sample showcase property in Islamabad near ISB gateway. Check live Amadeus hotel availability for confirmed rates.',
    star_rating: 4.8,
    image_url: 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=1200&q=80',
    ],
    facilities: ['Mountain Terrace', 'Airport Shuttle', 'Fine Dining', 'Courtyard Tea', 'High-Speed Wi-Fi'],
    sample_nightly_rate: 210,
    currency: 'USD',
    cancellation_policy: 'Sample showcase only — live cancellation terms come from Amadeus Hotel API.',
    is_sample: true,
  },
  {
    id: '22222222-2222-4222-8222-222222222207',
    destination_id: '11111111-1111-4111-8111-111111111109',
    name: 'The Imperial Lotus Haveli (Sample Showcase)',
    city: 'New Delhi',
    city_code: 'DEL',
    country: 'India',
    address: 'Janpath Lane, New Delhi (Sample Address)',
    description:
      'Demo/Sample showcase property in New Delhi (DEL). Live room inventory and pricing require Amadeus hotel API credentials.',
    star_rating: 5.0,
    image_url: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
    ],
    facilities: ['Ayurvedic Spa', 'Heritage Courtyard', 'Poolside Veranda', 'Concierge', 'Airport Transfer'],
    sample_nightly_rate: 280,
    currency: 'USD',
    cancellation_policy: 'Sample showcase only — live cancellation terms come from Amadeus Hotel API.',
    is_sample: true,
  },
];
