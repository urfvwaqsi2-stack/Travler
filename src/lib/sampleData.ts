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
 * Clearly marked Demo / Sample Pakistani destinations and showcase hotels used for design
 * preview and local development when Supabase isn't seeded yet.
 * Never presented as real-time bookable inventory.
 */
export const SAMPLE_DESTINATIONS: DestinationRecord[] = [
  {
    id: '11111111-1111-4111-8111-111111111101',
    slug: 'islamabad-pakistan',
    name: 'Islamabad',
    country: 'Pakistan',
    region: 'Islamabad Capital Territory',
    iata_city_code: 'ISB',
    tagline: 'Margalla Hills trails, Faisal Mosque serenity, and tree-lined avenues',
    description:
      'Sample destination guide: Pakistan’s serene capital nestled at the foot of the Margalla Hills, serving as the main gateway to northern valleys, motorway coaches, and Pakistan Railways.',
    image_url: 'https://images.unsplash.com/photo-1622547748225-3fc4abd2cca0?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1564501049412-61c2a3083791?auto=format&fit=crop&w=1200&q=80',
    ],
    highlights: ['Faisal Mosque', 'Daman-e-Koh & Margalla Trails', 'Lok Virsa Heritage Museum', 'Rawal Lake Promenade'],
    best_time_to_visit: 'October – April',
    sample_daily_budget: 140,
    currency: 'USD',
    latitude: 33.6844,
    longitude: 73.0479,
    is_sample: true,
  },
  {
    id: '11111111-1111-4111-8111-111111111102',
    slug: 'lahore-pakistan',
    name: 'Lahore',
    country: 'Pakistan',
    region: 'Punjab',
    iata_city_code: 'LHE',
    tagline: 'Mughal architecture, Walled City food streets, and vibrant cultural heritage',
    description:
      'Sample destination guide: The cultural heart of Pakistan pairs the Badshahi Mosque, Lahore Fort, and Shalimar Gardens with Fort Road rooftop dining and M2 Motorway connectivity.',
    image_url: 'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80',
    ],
    highlights: ['Badshahi Mosque & Lahore Fort', 'Shalimar Gardens', 'Fort Road Food Street', 'Wazir Khan Mosque'],
    best_time_to_visit: 'October – March',
    sample_daily_budget: 135,
    currency: 'USD',
    latitude: 31.5204,
    longitude: 74.3587,
    is_sample: true,
  },
  {
    id: '11111111-1111-4111-8111-111111111103',
    slug: 'karachi-pakistan',
    name: 'Karachi',
    country: 'Pakistan',
    region: 'Sindh',
    iata_city_code: 'KHI',
    tagline: 'Arabian Sea sunsets, Clifton promenade, and iconic coastal dining',
    description:
      'Sample destination guide: Pakistan’s coastal metropolis blending Mohatta Palace heritage, Clifton seafront breezes, Do Darya seafood grills, and primary air/rail connections.',
    image_url: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=80',
    ],
    highlights: ['Clifton & Do Darya Coast', 'Mohatta Palace Museum', 'Burns Road Culinary Walk', 'Frere Hall'],
    best_time_to_visit: 'November – March',
    sample_daily_budget: 150,
    currency: 'USD',
    latitude: 24.8607,
    longitude: 67.0011,
    is_sample: true,
  },
  {
    id: '11111111-1111-4111-8111-111111111104',
    slug: 'hunza-gilgit-pakistan',
    name: 'Hunza & Gilgit',
    country: 'Pakistan',
    region: 'Gilgit-Baltistan',
    iata_city_code: 'GIL',
    tagline: 'Rakaposhi snow peaks, Attabad turquoise waters, and ancient Baltit Fort',
    description:
      'Sample destination guide: High in the Karakoram mountains, Hunza offers apricot blossom valleys, historic Altit & Baltit forts, and 4x4 SUV routes along the Karakoram Highway.',
    image_url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80',
    ],
    highlights: ['Baltit & Altit Forts', 'Attabad Lake Boating', 'Passu Cones & Hussaini Bridge', 'Eagle’s Nest Sunset'],
    best_time_to_visit: 'April – October',
    sample_daily_budget: 165,
    currency: 'USD',
    latitude: 36.3167,
    longitude: 74.65,
    is_sample: true,
  },
  {
    id: '11111111-1111-4111-8111-111111111105',
    slug: 'skardu-baltistan-pakistan',
    name: 'Skardu & Shangrila',
    country: 'Pakistan',
    region: 'Gilgit-Baltistan',
    iata_city_code: 'KDU',
    tagline: 'Deosai alpine plains, Upper Kachura lakes, and towering granite peaks',
    description:
      'Sample destination guide: Accessible via direct PIA flights (KDU) or 4x4 Karakoram expeditions, Skardu is famous for Shigar Fort, Cold Desert dunes, and crystal mountain lakes.',
    image_url: 'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1200&q=80',
    ],
    highlights: ['Shangrila & Upper Kachura Lake', 'Deosai National Park', 'Shigar Heritage Fort', 'Katpana Cold Desert'],
    best_time_to_visit: 'May – September',
    sample_daily_budget: 175,
    currency: 'USD',
    latitude: 35.2971,
    longitude: 75.6333,
    is_sample: true,
  },
  {
    id: '11111111-1111-4111-8111-111111111106',
    slug: 'swat-kalam-pakistan',
    name: 'Swat & Kalam Valley',
    country: 'Pakistan',
    region: 'Khyber Pakhtunkhwa',
    iata_city_code: 'PEW',
    tagline: 'Pine-clad alpine rivers, Malam Jabba slopes, and Mahodand Lake',
    description:
      'Sample destination guide: Linked directly via the Swat Expressway and Peshawar (PEW), offering emerald river valleys, Gandhara heritage sites, and cool cedar forests.',
    image_url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80',
    ],
    highlights: ['Malam Jabba Chairlift', 'Kalam Cedar Forests', 'Mahodand Lake', 'Swat Archaeological Museum'],
    best_time_to_visit: 'April – October',
    sample_daily_budget: 130,
    currency: 'USD',
    latitude: 35.2227,
    longitude: 72.4258,
    is_sample: true,
  },
];

export const SAMPLE_HOTELS: SampleHotelRecord[] = [
  {
    id: '22222222-2222-4222-8222-222222222206',
    destination_id: '11111111-1111-4111-8111-111111111101',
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
    id: '22222222-2222-4222-8222-222222222208',
    destination_id: '11111111-1111-4111-8111-111111111102',
    name: 'Pearl Mall Road Lahore (Sample Showcase)',
    city: 'Lahore',
    city_code: 'LHE',
    country: 'Pakistan',
    address: 'Shahrah-e-Quaid-e-Azam (Mall Road), Lahore (Sample Address)',
    description:
      'Demo/Sample showcase property in Lahore (LHE) with Mughal courtyard dining and quick access to Gulberg & Fort Road.',
    star_rating: 5.0,
    image_url: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
    ],
    facilities: ['Heritage Lounge', 'Pool & Spa', 'Airport Transfer (LHE)', 'Rooftop Grill', '24h Concierge'],
    sample_nightly_rate: 195,
    currency: 'USD',
    cancellation_policy: 'Sample showcase only — live cancellation terms come from Amadeus Hotel API.',
    is_sample: true,
  },
  {
    id: '22222222-2222-4222-8222-222222222209',
    destination_id: '11111111-1111-4111-8111-111111111103',
    name: 'Clifton Seafront Grand Karachi (Sample Showcase)',
    city: 'Karachi',
    city_code: 'KHI',
    country: 'Pakistan',
    address: 'Marine Promenade, Clifton Block 4, Karachi (Sample Address)',
    description:
      'Demo/Sample showcase property in Karachi (KHI) overlooking the Arabian Sea near Clifton and DHA dining districts.',
    star_rating: 4.9,
    image_url: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80',
    ],
    facilities: ['Sea-View Suites', 'Executive Club', 'Jinnah Airport Shuttle', 'Seafood Terrace', 'Fitness'],
    sample_nightly_rate: 185,
    currency: 'USD',
    cancellation_policy: 'Sample showcase only — live cancellation terms come from Amadeus Hotel API.',
    is_sample: true,
  },
  {
    id: '22222222-2222-4222-8222-222222222210',
    destination_id: '11111111-1111-4111-8111-111111111104',
    name: 'Baltit Peaks Lodge Hunza (Sample Showcase)',
    city: 'Karimabad, Hunza',
    city_code: 'GIL',
    country: 'Pakistan',
    address: 'Zero Point Terrace, Karimabad, Hunza Valley (Sample Address)',
    description:
      'Demo/Sample mountain lodge showcase facing Rakaposhi and Ultar Sar in northern Pakistan (via GIL/ISB gateway).',
    star_rating: 4.9,
    image_url: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80',
    ],
    facilities: ['Glacier View Balconies', 'Apricot Orchard Cafe', '4x4 Valley Transfers', 'Bonfire Terrace'],
    sample_nightly_rate: 165,
    currency: 'USD',
    cancellation_policy: 'Sample showcase only — live cancellation terms come from Amadeus Hotel API.',
    is_sample: true,
  },
  {
    id: '22222222-2222-4222-8222-222222222211',
    destination_id: '11111111-1111-4111-8111-111111111105',
    name: 'Shigar Heritage Fort Retreat Skardu (Sample Showcase)',
    city: 'Skardu',
    city_code: 'KDU',
    country: 'Pakistan',
    address: 'Shigar Valley Road, Skardu, Gilgit-Baltistan (Sample Address)',
    description:
      'Demo/Sample restored Balti stone-and-timber retreat surrounded by apricot orchards and Karakoram peaks.',
    star_rating: 5.0,
    image_url: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80',
    ],
    facilities: ['Heritage Stone Suites', 'Orchard Breakfast', 'Skardu Airport Transfer', 'Deosai 4x4 Desk'],
    sample_nightly_rate: 220,
    currency: 'USD',
    cancellation_policy: 'Sample showcase only — live cancellation terms come from Amadeus Hotel API.',
    is_sample: true,
  },
  {
    id: '22222222-2222-4222-8222-222222222212',
    destination_id: '11111111-1111-4111-8111-111111111106',
    name: 'Swat Pine River Resort Kalam (Sample Showcase)',
    city: 'Swat / Kalam',
    city_code: 'PEW',
    country: 'Pakistan',
    address: 'Ushu Riverbank Road, Kalam, Swat Valley (Sample Address)',
    description:
      'Demo/Sample cedar riverside resort nestled beside the Swat River in Khyber Pakhtunkhwa.',
    star_rating: 4.7,
    image_url: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?auto=format&fit=crop&w=1200&q=80',
    gallery_urls: [
      'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80',
    ],
    facilities: ['Riverside Lawns', 'Trout Grill', 'Bonfire Lounge', 'Private Van Parking'],
    sample_nightly_rate: 145,
    currency: 'USD',
    cancellation_policy: 'Sample showcase only — live cancellation terms come from Amadeus Hotel API.',
    is_sample: true,
  },
];
