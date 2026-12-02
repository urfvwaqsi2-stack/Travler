export interface AirportOption {
  code: string;
  city: string;
  name: string;
  country: string;
  regionGroup: 'Federal & Punjab' | 'Sindh & Balochistan' | 'KPK & Gilgit-Baltistan';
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
  // Federal & Punjab
  {
    code: 'ISB',
    city: 'Islamabad',
    name: 'Islamabad International Airport',
    country: 'Pakistan',
    regionGroup: 'Federal & Punjab',
  },
  {
    code: 'LHE',
    city: 'Lahore',
    name: 'Allama Iqbal International Airport',
    country: 'Pakistan',
    regionGroup: 'Federal & Punjab',
  },
  {
    code: 'MUX',
    city: 'Multan',
    name: 'Multan International Airport',
    country: 'Pakistan',
    regionGroup: 'Federal & Punjab',
  },
  {
    code: 'SKT',
    city: 'Sialkot',
    name: 'Sialkot International Airport',
    country: 'Pakistan',
    regionGroup: 'Federal & Punjab',
  },
  {
    code: 'LYP',
    city: 'Faisalabad',
    name: 'Faisalabad International Airport',
    country: 'Pakistan',
    regionGroup: 'Federal & Punjab',
  },

  // Sindh & Balochistan
  {
    code: 'KHI',
    city: 'Karachi',
    name: 'Jinnah International Airport',
    country: 'Pakistan',
    regionGroup: 'Sindh & Balochistan',
  },
  {
    code: 'UET',
    city: 'Quetta',
    name: 'Quetta International Airport',
    country: 'Pakistan',
    regionGroup: 'Sindh & Balochistan',
  },
  {
    code: 'GWD',
    city: 'Gwadar',
    name: 'New Gwadar International Airport',
    country: 'Pakistan',
    regionGroup: 'Sindh & Balochistan',
  },

  // KPK & Gilgit-Baltistan
  {
    code: 'PEW',
    city: 'Peshawar',
    name: 'Bacha Khan International Airport',
    country: 'Pakistan',
    regionGroup: 'KPK & Gilgit-Baltistan',
  },
  {
    code: 'KDU',
    city: 'Skardu',
    name: 'Skardu Airport',
    country: 'Pakistan',
    regionGroup: 'KPK & Gilgit-Baltistan',
  },
  {
    code: 'GIL',
    city: 'Gilgit',
    name: 'Gilgit Airport',
    country: 'Pakistan',
    regionGroup: 'KPK & Gilgit-Baltistan',
  },
];

export const FEATURED_AIRLINES: AirlineOption[] = [
  {
    code: 'PK',
    name: 'Pakistan International Airlines (PIA)',
    shortName: 'PIA (PK)',
    country: 'Pakistan',
    hubs: ['KHI', 'ISB', 'LHE'],
    tagline: 'National flag carrier connecting every Pakistani province including Skardu & Gilgit.',
    imageUrl: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1200&q=80',
    imageCaption:
      'Pakistan International Airlines (PIA) — domestic trunk and northern mountain flights across ISB, LHE, KHI, KDU, and GIL.',
    typicalAircraft: 'Airbus A320, Boeing 777 & ATR-42',
    cabinHighlights: [
      'Direct domestic trunk flights linking Karachi, Lahore, Islamabad & Quetta',
      'Scenic northern routes into Skardu (KDU) and Gilgit (GIL)',
      'Complimentary hot refreshments & domestic baggage allowance',
    ],
    baggageNote: 'Cabin + checked domestic baggage allowance confirmed per Duffel fare.',
  },
  {
    code: 'PA',
    name: 'Airblue',
    shortName: 'Airblue (PA)',
    country: 'Pakistan',
    hubs: ['ISB', 'LHE', 'KHI'],
    tagline: 'Private Pakistani carrier operating high-frequency Airbus A320/A321 domestic routes.',
    imageUrl: 'https://images.unsplash.com/photo-1569154941061-e231b4725ef1?auto=format&fit=crop&w=1200&q=80',
    imageCaption:
      'Airblue domestic Airbus A321neo operations linking Karachi (KHI), Islamabad (ISB), and Lahore (LHE).',
    typicalAircraft: 'Airbus A321neo & Airbus A320',
    cabinHighlights: [
      'High-frequency daily shuttles between Karachi, Lahore & Islamabad',
      'Modern Airbus narrow-body cabins with generous legroom rows',
      'Flexible domestic ticket tiers',
    ],
    baggageNote: 'Standard carry-on and checked bag limits depend on Value/Flexi fare.',
  },
  {
    code: 'ER',
    name: 'SereneAir',
    shortName: 'SereneAir (ER)',
    country: 'Pakistan',
    hubs: ['ISB', 'KHI', 'LHE'],
    tagline: 'Pakistani domestic airline renowned for warm hospitality and spacious Airbus cabins.',
    imageUrl: 'https://images.unsplash.com/photo-1556388158-158ea5ccacbd?auto=format&fit=crop&w=1200&q=80',
    imageCaption:
      'SereneAir domestic flights connecting Islamabad (ISB), Karachi (KHI), Lahore (LHE), Peshawar (PEW), and Quetta (UET).',
    typicalAircraft: 'Airbus A330-200 & Boeing 737-800',
    cabinHighlights: [
      'Wide-body A330 comfort on select Karachi–Islamabad trunk flights',
      'Complimentary Pakistani meals & chai onboard',
      'Serving Peshawar, Quetta, Lahore, Karachi, and Islamabad',
    ],
    baggageNote: 'Checked baggage included on most SereneAir domestic tickets.',
  },
  {
    code: '9P',
    name: 'Fly Jinnah',
    shortName: 'Fly Jinnah (9P)',
    country: 'Pakistan',
    hubs: ['KHI', 'ISB', 'LHE'],
    tagline: 'Modern Pakistani carrier serving major domestic cities with new Airbus A320 aircraft.',
    imageUrl: 'https://images.unsplash.com/photo-1464037866556-6812c9d1c72e?auto=format&fit=crop&w=1200&q=80',
    imageCaption:
      'Fly Jinnah domestic Airbus A320 network linking Karachi, Islamabad, Lahore, Peshawar, and Quetta.',
    typicalAircraft: 'Airbus A320-200',
    cabinHighlights: [
      'Direct point-to-point routes across 5+ Pakistani cities',
      'On-demand SkyCafe Pakistani snacks & beverages',
      'Affordable domestic fares with optional extra legroom',
    ],
    baggageNote: 'Carry-on included; checked bag weight selectable per fare bundle.',
  },
];

export const HOTEL_CITY_CODES = [
  { code: 'ISB', label: 'ISB — Islamabad, Pakistan' },
  { code: 'LHE', label: 'LHE — Lahore, Pakistan' },
  { code: 'KHI', label: 'KHI — Karachi, Pakistan' },
  { code: 'PEW', label: 'PEW — Peshawar & Swat, Pakistan' },
  { code: 'MUX', label: 'MUX — Multan, Pakistan' },
  { code: 'SKT', label: 'SKT — Sialkot, Pakistan' },
  { code: 'LYP', label: 'LYP — Faisalabad, Pakistan' },
  { code: 'UET', label: 'UET — Quetta, Pakistan' },
  { code: 'KDU', label: 'KDU — Skardu, Gilgit-Baltistan' },
  { code: 'GIL', label: 'GIL — Gilgit & Hunza, Pakistan' },
];

export const FEATURED_CORRIDOR_ROUTES: CorridorRouteOption[] = [
  {
    label: 'Karachi → Islamabad (PIA)',
    origin: 'KHI',
    destination: 'ISB',
    airline: 'PK',
    flightHours: '2h 00m (2.0 hrs)',
    distanceKm: 1125,
    aircraft: 'Airbus A320 / Boeing 777',
    imageUrl: 'https://images.unsplash.com/photo-1622547748225-3fc4abd2cca0?auto=format&fit=crop&w=1200&q=80',
    caption: 'Karachi (KHI) to Islamabad (ISB) — PIA domestic trunk flight from the Arabian Sea coast to Margalla Hills.',
  },
  {
    label: 'Lahore → Karachi (Airblue)',
    origin: 'LHE',
    destination: 'KHI',
    airline: 'PA',
    flightHours: '1h 50m (1.8 hrs)',
    distanceKm: 1025,
    aircraft: 'Airbus A321neo',
    imageUrl: 'https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=1200&q=80',
    caption: 'Lahore (LHE) to Karachi (KHI) — Daily domestic jet connection between Punjab and Sindh.',
  },
  {
    label: 'Islamabad → Skardu (PIA)',
    origin: 'ISB',
    destination: 'KDU',
    airline: 'PK',
    flightHours: '1h 05m (1.1 hrs)',
    distanceKm: 280,
    aircraft: 'Airbus A320',
    imageUrl: 'https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=1200&q=80',
    caption: 'Islamabad (ISB) to Skardu (KDU) — Spectacular Karakoram mountain flight past Nanga Parbat.',
  },
  {
    label: 'Islamabad → Gilgit (PIA)',
    origin: 'ISB',
    destination: 'GIL',
    airline: 'PK',
    flightHours: '1h 10m (1.2 hrs)',
    distanceKm: 290,
    aircraft: 'ATR 42-500',
    imageUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1200&q=80',
    caption: 'Islamabad (ISB) to Gilgit (GIL) — Scenic northern valley flight serving Hunza and Gilgit-Baltistan.',
  },
  {
    label: 'Karachi → Quetta (SereneAir)',
    origin: 'KHI',
    destination: 'UET',
    airline: 'ER',
    flightHours: '1h 20m (1.3 hrs)',
    distanceKm: 590,
    aircraft: 'Boeing 737-800',
    imageUrl: 'https://images.unsplash.com/photo-1556388158-158ea5ccacbd?auto=format&fit=crop&w=1200&q=80',
    caption: 'Karachi (KHI) to Quetta (UET) — Fast domestic connection across Sindh and Balochistan highlands.',
  },
  {
    label: 'Peshawar → Karachi (Fly Jinnah)',
    origin: 'PEW',
    destination: 'KHI',
    airline: '9P',
    flightHours: '2h 05m (2.1 hrs)',
    distanceKm: 1110,
    aircraft: 'Airbus A320',
    imageUrl: 'https://images.unsplash.com/photo-1464037866556-6812c9d1c72e?auto=format&fit=crop&w=1200&q=80',
    caption: 'Peshawar (PEW) to Karachi (KHI) — Direct north-to-south national corridor connecting KPK with Sindh.',
  },
];

export const PILOT_PROFILES: PilotProfile[] = [
  {
    id: 'pilot-pk-ayesha',
    name: 'Capt. Ayesha Siddiqui',
    pronouns: 'She / Her',
    rank: 'Senior Captain (PIA)',
    airlineCode: 'PK',
    airlineName: 'Pakistan International Airlines (PIA)',
    yearsExperience: 16,
    flightHoursLogged: '12,400+ hrs',
    aircraftRatings: ['Airbus A320', 'Boeing 777-200LR'],
    languages: ['Urdu', 'English', 'Punjabi'],
    specialty: 'Islamabad (ISB), Skardu (KDU) & Lahore (LHE) northern approaches',
    bio: '16-year PIA veteran specializing in Karakoram mountain approaches into Skardu and Gilgit alongside Islamabad–Karachi trunk flights.',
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
    yearsExperience: 14,
    flightHoursLogged: '10,400+ hrs',
    aircraftRatings: ['Boeing 777-300ER', 'Airbus A320'],
    languages: ['Urdu', 'English', 'Sindhi'],
    specialty: 'Karachi (KHI) coastal wind precision & domestic trunk corridors',
    bio: 'Karachi-based captain with 14 years of domestic Pakistani aviation experience, praised by travelers for smooth landings and clear cockpit briefings.',
    rating: 4.8,
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
    isSample: true,
  },
  {
    id: 'pilot-pa-zainab',
    name: 'Capt. Zainab Tariq',
    pronouns: 'She / Her',
    rank: 'Senior Airbus A321neo Captain',
    airlineCode: 'PA',
    airlineName: 'Airblue',
    yearsExperience: 13,
    flightHoursLogged: '9,700+ hrs',
    aircraftRatings: ['Airbus A321neo', 'Airbus A320'],
    languages: ['Urdu', 'English', 'Punjabi'],
    specialty: 'High-punctuality Lahore ↔ Karachi & Islamabad shuttles',
    bio: 'Leads Airbus A321neo line operations between Lahore, Islamabad, and Karachi with an outstanding on-time departure record.',
    rating: 4.9,
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80',
    isSample: true,
  },
  {
    id: 'pilot-er-farhan',
    name: 'Capt. Farhan Malik',
    pronouns: 'He / Him',
    rank: 'Fleet Training Captain',
    airlineCode: 'ER',
    airlineName: 'SereneAir',
    yearsExperience: 18,
    flightHoursLogged: '13,900+ hrs',
    aircraftRatings: ['Airbus A330-200', 'Boeing 737-800'],
    languages: ['Urdu', 'English', 'Pashto'],
    specialty: 'Quetta (UET) high-altitude approaches & Peshawar–Karachi sectors',
    bio: '18 years flying across Balochistan, KPK, Punjab, and Sindh with specialized certification for Quetta highland wind shear operations.',
    rating: 4.9,
    avatarUrl: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=600&q=80',
    isSample: true,
  },
  {
    id: 'pilot-9p-hina',
    name: 'Capt. Hina Javed',
    pronouns: 'She / Her',
    rank: 'Line Captain',
    airlineCode: '9P',
    airlineName: 'Fly Jinnah',
    yearsExperience: 11,
    flightHoursLogged: '8,600+ hrs',
    aircraftRatings: ['Airbus A320-200'],
    languages: ['Urdu', 'English'],
    specialty: 'Smooth monsoon-season coastal approaches & KHI–PEW routes',
    bio: 'Experienced Airbus A320 captain connecting Karachi, Peshawar, Quetta, Lahore, and Islamabad with passenger-focused smooth descents.',
    rating: 4.8,
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80',
    isSample: true,
  },
];
