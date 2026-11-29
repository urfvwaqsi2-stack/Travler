export interface AirportOption {
  code: string;
  city: string;
  name: string;
  country: string;
  regionGroup: 'Dubai & UAE' | 'Pakistan' | 'India' | 'Global Hubs';
}

export interface AirlineOption {
  code: string;
  name: string;
  shortName: string;
  country: string;
  hubs: string[];
  tagline: string;
  imageUrl: string;
  imageCaption: string;
  typicalAircraft: string;
  cabinHighlights: string[];
  baggageNote: string;
}

export interface CorridorRouteOption {
  label: string;
  origin: string;
  destination: string;
  airline: string;
  flightHours: string;
  distanceKm: number;
  aircraft: string;
  imageUrl: string;
  caption: string;
}

export interface PilotProfile {
  id: string;
  name: string;
  pronouns: 'He / Him' | 'She / Her';
  rank: string;
  airlineCode: string;
  airlineName: string;
  yearsExperience: number;
  flightHoursLogged: string;
  aircraftRatings: string[];
  languages: string[];
  specialty: string;
  bio: string;
  rating: number;
  avatarUrl: string;
  isSample: true;
}

export const AIRPORTS: AirportOption[] = [
  // Dubai & UAE
  {
    code: 'DXB',
    city: 'Dubai',
    name: 'Dubai International Airport',
    country: 'United Arab Emirates',
    regionGroup: 'Dubai & UAE',
  },
  {
    code: 'DWC',
    city: 'Dubai',
    name: 'Al Maktoum International Airport',
    country: 'United Arab Emirates',
    regionGroup: 'Dubai & UAE',
  },
  {
    code: 'AUH',
    city: 'Abu Dhabi',
    name: 'Zayed International Airport',
    country: 'United Arab Emirates',
    regionGroup: 'Dubai & UAE',
  },

  // Pakistan
  {
    code: 'ISB',
    city: 'Islamabad',
    name: 'Islamabad International Airport',
    country: 'Pakistan',
    regionGroup: 'Pakistan',
  },
  {
    code: 'LHE',
    city: 'Lahore',
    name: 'Allama Iqbal International Airport',
    country: 'Pakistan',
    regionGroup: 'Pakistan',
  },
  {
    code: 'KHI',
    city: 'Karachi',
    name: 'Jinnah International Airport',
    country: 'Pakistan',
    regionGroup: 'Pakistan',
  },
  {
    code: 'PEW',
    city: 'Peshawar',
    name: 'Bacha Khan International Airport',
    country: 'Pakistan',
    regionGroup: 'Pakistan',
  },
  {
    code: 'SKT',
    city: 'Sialkot',
    name: 'Sialkot International Airport',
    country: 'Pakistan',
    regionGroup: 'Pakistan',
  },
  {
    code: 'MUX',
    city: 'Multan',
    name: 'Multan International Airport',
    country: 'Pakistan',
    regionGroup: 'Pakistan',
  },
  {
    code: 'LYP',
    city: 'Faisalabad',
    name: 'Faisalabad International Airport',
    country: 'Pakistan',
    regionGroup: 'Pakistan',
  },
  {
    code: 'UET',
    city: 'Quetta',
    name: 'Quetta International Airport',
    country: 'Pakistan',
    regionGroup: 'Pakistan',
  },

  // India
  {
    code: 'DEL',
    city: 'New Delhi',
    name: 'Indira Gandhi International Airport',
    country: 'India',
    regionGroup: 'India',
  },
  {
    code: 'BOM',
    city: 'Mumbai',
    name: 'Chhatrapati Shivaji Maharaj International Airport',
    country: 'India',
    regionGroup: 'India',
  },
  {
    code: 'BLR',
    city: 'Bengaluru',
    name: 'Kempegowda International Airport',
    country: 'India',
    regionGroup: 'India',
  },
  {
    code: 'HYD',
    city: 'Hyderabad',
    name: 'Rajiv Gandhi International Airport',
    country: 'India',
    regionGroup: 'India',
  },
  {
    code: 'MAA',
    city: 'Chennai',
    name: 'Chennai International Airport',
    country: 'India',
    regionGroup: 'India',
  },
  {
    code: 'CCU',
    city: 'Kolkata',
    name: 'Netaji Subhas Chandra Bose International Airport',
    country: 'India',
    regionGroup: 'India',
  },
  {
    code: 'AMD',
    city: 'Ahmedabad',
    name: 'Sardar Vallabhbhai Patel International Airport',
    country: 'India',
    regionGroup: 'India',
  },
  {
    code: 'COK',
    city: 'Kochi',
    name: 'Cochin International Airport',
    country: 'India',
    regionGroup: 'India',
  },
  {
    code: 'GOI',
    city: 'Goa',
    name: 'Goa Dabolim International Airport',
    country: 'India',
    regionGroup: 'India',
  },

  // Global Hubs
  {
    code: 'JFK',
    city: 'New York',
    name: 'John F. Kennedy International Airport',
    country: 'United States',
    regionGroup: 'Global Hubs',
  },
  {
    code: 'LHR',
    city: 'London',
    name: 'London Heathrow Airport',
    country: 'United Kingdom',
    regionGroup: 'Global Hubs',
  },
  {
    code: 'CDG',
    city: 'Paris',
    name: 'Paris Charles de Gaulle Airport',
    country: 'France',
    regionGroup: 'Global Hubs',
  },
  {
    code: 'CPT',
    city: 'Cape Town',
    name: 'Cape Town International Airport',
    country: 'South Africa',
    regionGroup: 'Global Hubs',
  },
  {
    code: 'NRT',
    city: 'Tokyo',
    name: 'Narita International Airport',
    country: 'Japan',
    regionGroup: 'Global Hubs',
  },
  {
    code: 'NAP',
    city: 'Naples',
    name: 'Naples International Airport (Amalfi Coast)',
    country: 'Italy',
    regionGroup: 'Global Hubs',
  },
  {
    code: 'JTR',
    city: 'Santorini',
    name: 'Santorini National Airport',
    country: 'Greece',
    regionGroup: 'Global Hubs',
  },
];

export const FEATURED_AIRLINES: AirlineOption[] = [
  {
    code: 'EK',
    name: 'Emirates',
    shortName: 'Emirates (EK)',
    country: 'Dubai, United Arab Emirates',
    hubs: ['DXB'],
    tagline: 'Flagship Dubai carrier connecting South Asia, Europe, and the Americas via DXB.',
    imageUrl: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80',
    imageCaption:
      'Emirates wide-body operations at Dubai International (DXB) Terminal 3 — connecting Karachi, Islamabad, Lahore, New Delhi, and Mumbai across six continents.',
    typicalAircraft: 'Boeing 777-300ER & Airbus A380-800',
    cabinHighlights: [
      'ICE in-flight entertainment with 6,500+ channels',
      'Regional multi-course South Asian & Arabic dining',
      'Onboard Wi-Fi & complimentary checked baggage on most fares',
    ],
    baggageNote: 'Cabin bag + checked baggage allowance varies by Economy/Business/First fare.',
  },
  {
    code: 'PK',
    name: 'Pakistan International Airlines (PIA)',
    shortName: 'PIA (PK)',
    country: 'Pakistan',
    hubs: ['KHI', 'ISB', 'LHE'],
    tagline: 'National flag carrier of Pakistan operating domestic and Gulf/international routes.',
    imageUrl: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1200&q=80',
    imageCaption:
      'Pakistan International Airlines (PIA) — direct flights linking Islamabad (ISB), Lahore (LHE), and Karachi (KHI) with Dubai (DXB) and domestic Pakistani cities.',
    typicalAircraft: 'Boeing 777-200LR / 777-300ER & Airbus A320',
    cabinHighlights: [
      'Direct non-stop corridors between Pakistan and Dubai (DXB)',
      'Traditional Pakistani hospitality & hot onboard meals',
      'Executive Economy and Business options on wide-body routes',
    ],
    baggageNote: 'Checked baggage and carry-on limits confirmed live per selected Duffel fare.',
  },
  {
    code: 'AI',
    name: 'Air India',
    shortName: 'Air India (AI)',
    country: 'India',
    hubs: ['DEL', 'BOM'],
    tagline: 'Major Indian international carrier connecting Delhi and Mumbai to Dubai and global hubs.',
    imageUrl: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1200&q=80',
    imageCaption:
      'Air India international departures from New Delhi (DEL) and Mumbai (BOM) connecting Indian metros with Dubai (DXB), London, and New York.',
    typicalAircraft: 'Airbus A350-900 & Boeing 787-8 Dreamliner',
    cabinHighlights: [
      'Non-stop departures from Indira Gandhi (DEL) and Mumbai (BOM)',
      'Complimentary regional Indian meals & beverages',
      'Star Alliance connections and lounge access for Business/First',
    ],
    baggageNote: 'Standard cabin + checked baggage included on most international tickets.',
  },
  {
    code: '6E',
    name: 'IndiGo',
    shortName: 'IndiGo (6E)',
    country: 'India',
    hubs: ['DEL', 'BOM', 'BLR'],
    tagline: 'Extensive Indian domestic and regional network including Dubai connections.',
    imageUrl: 'https://images.unsplash.com/photo-1529253355930-ddbe423a2ac7?auto=format&fit=crop&w=1200&q=80',
    imageCaption:
      'IndiGo regional jet network connecting New Delhi (DEL), Mumbai (BOM), Bengaluru (BLR), and Hyderabad (HYD) to Dubai (DXB) and across India.',
    typicalAircraft: 'Airbus A320neo & Airbus A321neo',
    cabinHighlights: [
      'High-frequency departures across 9+ major Indian airports',
      'Punctual point-to-point regional flights to Dubai (DXB)',
      'Optional XL legroom seating and pre-booked meals',
    ],
    baggageNote: 'Carry-on and checked bag rules vary by Saver / Flexi fare tier.',
  },
];

export const HOTEL_CITY_CODES = [
  { code: 'DXB', label: 'DXB — Dubai, UAE' },
  { code: 'ISB', label: 'ISB — Islamabad, Pakistan' },
  { code: 'LHE', label: 'LHE — Lahore, Pakistan' },
  { code: 'KHI', label: 'KHI — Karachi, Pakistan' },
  { code: 'DEL', label: 'DEL — New Delhi, India' },
  { code: 'BOM', label: 'BOM — Mumbai, India' },
  { code: 'BLR', label: 'BLR — Bengaluru, India' },
  { code: 'GOI', label: 'GOI — Goa, India' },
  { code: 'PAR', label: 'PAR — Paris, France' },
  { code: 'NYC', label: 'NYC — New York, USA' },
  { code: 'OSA', label: 'OSA — Kyoto / Osaka, Japan' },
  { code: 'CPT', label: 'CPT — Cape Town, South Africa' },
  { code: 'NAP', label: 'NAP — Naples / Amalfi, Italy' },
  { code: 'JTR', label: 'JTR — Santorini, Greece' },
];

export const FEATURED_CORRIDOR_ROUTES: CorridorRouteOption[] = [
  {
    label: 'Karachi → Dubai (Emirates)',
    origin: 'KHI',
    destination: 'DXB',
    airline: 'EK',
    flightHours: '2h 15m (2.3 hrs)',
    distanceKm: 1185,
    aircraft: 'Boeing 777-300ER',
    imageUrl: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1200&q=80',
    caption: 'Karachi (KHI) to Dubai (DXB) — Emirates direct Arabian Sea crossing into Dubai Terminal 3.',
  },
  {
    label: 'Islamabad → Dubai (PIA)',
    origin: 'ISB',
    destination: 'DXB',
    airline: 'PK',
    flightHours: '3h 25m (3.4 hrs)',
    distanceKm: 1925,
    aircraft: 'Boeing 777-200LR',
    imageUrl: 'https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=1200&q=80',
    caption: 'Islamabad (ISB) to Dubai (DXB) — PIA direct flight from Pakistan’s capital to Dubai International.',
  },
  {
    label: 'Lahore → Dubai (PIA)',
    origin: 'LHE',
    destination: 'DXB',
    airline: 'PK',
    flightHours: '3h 20m (3.3 hrs)',
    distanceKm: 1965,
    aircraft: 'Airbus A320 / Boeing 777',
    imageUrl: 'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=1200&q=80',
    caption: 'Lahore (LHE) to Dubai (DXB) — Non-stop PIA corridor connecting Allama Iqbal International to Dubai.',
  },
  {
    label: 'New Delhi → Dubai (Emirates)',
    origin: 'DEL',
    destination: 'DXB',
    airline: 'EK',
    flightHours: '3h 40m (3.7 hrs)',
    distanceKm: 2185,
    aircraft: 'Boeing 777-300ER / A380',
    imageUrl: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1200&q=80',
    caption: 'New Delhi (DEL) to Dubai (DXB) — High-capacity Emirates wide-body service from Terminal 3.',
  },
  {
    label: 'Mumbai → Dubai (Emirates)',
    origin: 'BOM',
    destination: 'DXB',
    airline: 'EK',
    flightHours: '3h 10m (3.2 hrs)',
    distanceKm: 1928,
    aircraft: 'Airbus A380 / Boeing 777',
    imageUrl: 'https://images.unsplash.com/photo-1529253355930-ddbe423a2ac7?auto=format&fit=crop&w=1200&q=80',
    caption: 'Mumbai (BOM) to Dubai (DXB) — Flagship Emirates coastal corridor linking Mumbai with Dubai.',
  },
  {
    label: 'Karachi → Islamabad (PIA)',
    origin: 'KHI',
    destination: 'ISB',
    airline: 'PK',
    flightHours: '2h 00m (2.0 hrs)',
    distanceKm: 1125,
    aircraft: 'Airbus A320',
    imageUrl: 'https://images.unsplash.com/photo-1622547748225-3fc4abd2cca0?auto=format&fit=crop&w=1200&q=80',
    caption: 'Karachi (KHI) to Islamabad (ISB) — PIA domestic trunk route connecting southern coast to northern hills.',
  },
  {
    label: 'New Delhi → Mumbai',
    origin: 'DEL',
    destination: 'BOM',
    airline: '',
    flightHours: '2h 15m (2.3 hrs)',
    distanceKm: 1138,
    aircraft: 'Airbus A320neo / A350',
    imageUrl: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80',
    caption: 'New Delhi (DEL) to Mumbai (BOM) — India’s premier domestic metro shuttle between DEL and BOM.',
  },
];

export const PILOT_PROFILES: PilotProfile[] = [
  {
    id: 'pilot-ek-tariq',
    name: 'Capt. Tariq Al-Mansoor',
    pronouns: 'He / Him',
    rank: 'Senior Line & Training Captain',
    airlineCode: 'EK',
    airlineName: 'Emirates',
    yearsExperience: 19,
    flightHoursLogged: '14,800+ hrs',
    aircraftRatings: ['Airbus A380-800', 'Boeing 777-300ER'],
    languages: ['Arabic', 'English', 'Urdu'],
    specialty: 'Smooth DXB crosswind landings & South Asia–Dubai wide-body corridors',
    bio: 'Former chief simulator instructor at Dubai Hub (DXB) with 19 years of incident-free long-haul and Gulf operations between Karachi, Delhi, Mumbai, and Dubai.',
    rating: 4.9,
    avatarUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=600&q=80',
    isSample: true,
  },
  {
    id: 'pilot-ek-amira',
    name: 'Capt. Amira Al-Hashimi',
    pronouns: 'She / Her',
    rank: 'Boeing 777 Fleet Captain',
    airlineCode: 'EK',
    airlineName: 'Emirates',
    yearsExperience: 14,
    flightHoursLogged: '11,200+ hrs',
    aircraftRatings: ['Boeing 777-300ER', 'Boeing 787-9'],
    languages: ['Arabic', 'English', 'French'],
    specialty: 'Night trans-continental flights & gentle descent profiles',
    bio: 'Leads passenger-comfort flight briefings out of Terminal 3 DXB, recognized for fuel-efficient oceanic routing and calm turbulence management.',
    rating: 4.9,
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80',
    isSample: true,
  },
  {
    id: 'pilot-pk-ayesha',
    name: 'Capt. Ayesha Siddiqui',
    pronouns: 'She / Her',
    rank: 'Senior Captain (PIA)',
    airlineCode: 'PK',
    airlineName: 'Pakistan International Airlines (PIA)',
    yearsExperience: 16,
    flightHoursLogged: '12,400+ hrs',
    aircraftRatings: ['Boeing 777-200LR', 'Airbus A320'],
    languages: ['Urdu', 'English', 'Punjabi'],
    specialty: 'Islamabad (ISB) & Lahore (LHE) approaches and Gulf trunk routes',
    bio: '16-year PIA veteran specializing in northern Pakistani terrain approaches and high-punctuality Islamabad–Dubai and Karachi–Islamabad services.',
    rating: 4.9,
    avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=600&q=80',
    isSample: true,
  },
  {
    id: 'pilot-pk-hamza',
    name: 'Capt. Hamza Qureshi',
    pronouns: 'He / Him',
    rank: 'Check Airman & Captain',
    airlineCode: 'PK',
    airlineName: 'Pakistan International Airlines (PIA)',
    yearsExperience: 13,
    flightHoursLogged: '9,850+ hrs',
    aircraftRatings: ['Boeing 777-300ER', 'Airbus A320'],
    languages: ['Urdu', 'English', 'Sindhi'],
    specialty: 'Karachi (KHI) coastal wind precision & direct DXB operations',
    bio: 'Karachi-based captain with extensive Gulf and domestic trunk experience, praised by travelers for clear cockpit updates and smooth touchdowns.',
    rating: 4.8,
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
    isSample: true,
  },
  {
    id: 'pilot-ai-vikram',
    name: 'Capt. Vikramaditya Rao',
    pronouns: 'He / Him',
    rank: 'Chief Wide-Body Captain',
    airlineCode: 'AI',
    airlineName: 'Air India',
    yearsExperience: 18,
    flightHoursLogged: '13,600+ hrs',
    aircraftRatings: ['Airbus A350-900', 'Boeing 787-8 Dreamliner'],
    languages: ['Hindi', 'English', 'Telugu'],
    specialty: 'Delhi (DEL) low-visibility ILS landings & long-haul A350 routes',
    bio: 'CAT-III low-visibility certified captain operating Air India flagship flights out of New Delhi (DEL) and Mumbai (BOM) to Dubai and Europe.',
    rating: 4.9,
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80',
    isSample: true,
  },
  {
    id: 'pilot-6e-ananya',
    name: 'Capt. Ananya Sharma',
    pronouns: 'She / Her',
    rank: 'Senior Airbus A321neo Captain',
    airlineCode: '6E',
    airlineName: 'IndiGo',
    yearsExperience: 11,
    flightHoursLogged: '8,900+ hrs',
    aircraftRatings: ['Airbus A321neo', 'Airbus A320neo'],
    languages: ['Hindi', 'English', 'Marathi'],
    specialty: 'High-frequency Mumbai/Bengaluru–Dubai & Indian metro shuttles',
    bio: 'Acclaimed for on-time departures and monsoon-season coastal approaches across Mumbai (BOM), Bengaluru (BLR), Goa (GOI), and Dubai (DXB).',
    rating: 4.8,
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80',
    isSample: true,
  },
];
