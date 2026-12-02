export interface PakistanBusOperator {
  code: string;
  name: string;
  fleetTypes: string[];
  bookingPlatform: string;
  tagline: string;
  imageUrl: string;
  caption: string;
}

export interface PakistanBusRoute {
  id: string;
  operatorCode: string;
  operatorName: string;
  coachType: string;
  originCity: string;
  destinationCity: string;
  originTerminal: string;
  destinationTerminal: string;
  highway: string;
  travelHours: string;
  distanceKm: number;
  departureTimes: string[];
  sampleFarePkr: number;
  amenities: string[];
  onlineBookingNote: string;
  imageUrl: string;
  caption: string;
}

export interface PakistanRestaurant {
  id: string;
  name: string;
  city: string;
  cityCode: string;
  area: string;
  cuisine: string;
  signatureDishes: string[];
  hours: string;
  samplePriceForTwoPkr: number;
  rating: number;
  description: string;
  imageUrl: string;
  caption: string;
  isSample: true;
}

export const PAKISTAN_BUS_OPERATORS: PakistanBusOperator[] = [
  {
    code: 'FM',
    name: 'Faisal Movers',
    fleetTypes: ['Yutong Master', 'Executive Plus', 'Business Class'],
    bookingPlatform: 'Faisal Movers Online / Bookme E-Ticket',
    tagline: 'Pakistan’s largest intercity motorway coach network with Executive & Yutong luxury fleets.',
    imageUrl: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80',
    caption: 'Faisal Movers Executive & Yutong coach fleet serving Lahore, Islamabad, Multan, Faisalabad, Peshawar, and Karachi.',
  },
  {
    code: 'DW',
    name: 'Daewoo Express',
    fleetTypes: ['Daewoo Gold Class', 'Daewoo Luxury', 'Yutong Comfort'],
    bookingPlatform: 'Daewoo Express Online Portal & App',
    tagline: 'Flagship scheduled motorway transport with dedicated terminals, punctuality, and onboard hostesses.',
    imageUrl: 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&w=1200&q=80',
    caption: 'Daewoo Express scheduled intercity coaches operating across M1/M2/M5 motorway terminals.',
  },
  {
    code: 'YT',
    name: 'Yutong Master / Skyways',
    fleetTypes: ['Yutong ZK6122H9', 'Yutong Business Sleeper', 'Executive Coach'],
    bookingPlatform: 'Online E-Ticket (Skyways / Bookme)',
    tagline: 'Modern Yutong air-suspended coaches featuring panoramic windows, USB charging, and VOD screens.',
    imageUrl: 'https://images.unsplash.com/photo-1557223562-6c77ef16210f?auto=format&fit=crop&w=1200&q=80',
    caption: 'Yutong luxury intercity coach engineered for smooth long-distance travel across Pakistani motorways.',
  },
  {
    code: 'RM',
    name: 'Road Master',
    fleetTypes: ['Yutong Gold', 'Business Class'],
    bookingPlatform: 'Road Master App / Bookme',
    tagline: 'Premium motorway travel with reclining leather seats, Wi-Fi, and onboard snack service.',
    imageUrl: 'https://images.unsplash.com/photo-1494515843206-f3117d3f51b7?auto=format&fit=crop&w=1200&q=80',
    caption: 'Road Master intercity service linking Lahore, Islamabad, Multan, and Sargodha.',
  },
  {
    code: 'BT',
    name: 'Bilal Travels & Niazi Express',
    fleetTypes: ['Yutong Executive', 'Daewoo Super'],
    bookingPlatform: 'Online Seat Booking (Bookme / Sastaticket)',
    tagline: 'Frequent hourly departures connecting Punjab, KPK, and Sindh cities at accessible fares.',
    imageUrl: 'https://images.unsplash.com/photo-1519003722824-194d4455a60c?auto=format&fit=crop&w=1200&q=80',
    caption: 'Bilal Travels & Niazi Express high-frequency online coach departures across Pakistan.',
  },
];

export const PAKISTAN_BUS_ROUTES: PakistanBusRoute[] = [
  {
    id: 'bus-fm-lhe-isb',
    operatorCode: 'FM',
    operatorName: 'Faisal Movers',
    coachType: 'Yutong Business Class',
    originCity: 'Lahore',
    destinationCity: 'Islamabad',
    originTerminal: 'Thokar Niaz Baig / Kalma Chowk Terminal, Lahore',
    destinationTerminal: 'Faizabad / 26 Number Terminal, Islamabad',
    highway: 'M2 Motorway',
    travelHours: '4h 30m',
    distanceKm: 375,
    departureTimes: ['07:00 AM', '11:00 AM', '03:00 PM', '07:00 PM', '11:30 PM'],
    sampleFarePkr: 2450,
    amenities: ['Yutong Air Suspension', 'Onboard Wi-Fi', '10" Seat Screens', 'Refreshment Box', 'USB Charging'],
    onlineBookingNote: 'Online E-Ticket (Sample schedule — live seat selection requires operator feed).',
    imageUrl: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80',
    caption: 'Faisal Movers Yutong Business Class along the scenic M2 Motorway from Lahore to Islamabad (4h 30m).',
  },
  {
    id: 'bus-dw-isb-lhe',
    operatorCode: 'DW',
    operatorName: 'Daewoo Express',
    coachType: 'Daewoo Gold Class',
    originCity: 'Islamabad',
    destinationCity: 'Lahore',
    originTerminal: 'Daewoo Terminal, Rawalpindi / Islamabad',
    destinationTerminal: 'Thokar Niaz Baig Daewoo Terminal, Lahore',
    highway: 'M2 Motorway',
    travelHours: '4h 20m',
    distanceKm: 375,
    departureTimes: ['06:30 AM', '09:30 AM', '01:30 PM', '05:30 PM', '10:00 PM'],
    sampleFarePkr: 2600,
    amenities: ['Daewoo Gold Seating', 'Dedicated Lounge', 'Hostess Service', 'Snack & Tea', 'AC'],
    onlineBookingNote: 'Online E-Ticket (Sample schedule — live seat inventory via Daewoo portal).',
    imageUrl: 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&w=1200&q=80',
    caption: 'Daewoo Express Gold Class connecting Rawalpindi/Islamabad to Lahore via Salt Range M2 Motorway.',
  },
  {
    id: 'bus-yt-lhe-mux',
    operatorCode: 'YT',
    operatorName: 'Yutong Master / Skyways',
    coachType: 'Yutong ZK6122H9 Executive',
    originCity: 'Lahore',
    destinationCity: 'Multan',
    originTerminal: 'Band Road / Thokar Terminal, Lahore',
    destinationTerminal: 'Vehari Chowk Terminal, Multan',
    highway: 'M3 / M4 Motorway',
    travelHours: '4h 00m',
    distanceKm: 345,
    departureTimes: ['08:00 AM', '12:00 PM', '04:00 PM', '09:00 PM'],
    sampleFarePkr: 2150,
    amenities: ['Yutong Master Coach', 'Reclining Seats', 'USB Ports', 'Climate Control', 'Online QR Ticket'],
    onlineBookingNote: 'Online E-Ticket (Sample schedule preview).',
    imageUrl: 'https://images.unsplash.com/photo-1557223562-6c77ef16210f?auto=format&fit=crop&w=1200&q=80',
    caption: 'Yutong Master Executive coach cruising the M3/M4 Motorway between Lahore and Multan in 4 hours.',
  },
  {
    id: 'bus-fm-lhe-khi',
    operatorCode: 'FM',
    operatorName: 'Faisal Movers',
    coachType: 'Yutong Sleeper / Executive Plus',
    originCity: 'Lahore',
    destinationCity: 'Karachi',
    originTerminal: 'Thokar Niaz Baig Terminal, Lahore',
    destinationTerminal: 'Sohrab Goth Terminal, Karachi',
    highway: 'M5 / M9 Motorway',
    travelHours: '17h 30m',
    distanceKm: 1210,
    departureTimes: ['02:00 PM', '06:00 PM', '08:30 PM'],
    sampleFarePkr: 6900,
    amenities: ['Lie-Flat / Deep Recline', '2 Meal Stops', 'Wi-Fi & Entertainment', 'Blanket & Pillow', 'AC'],
    onlineBookingNote: 'Online E-Ticket (Overnight motorway service preview).',
    imageUrl: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80',
    caption: 'Faisal Movers overnight Yutong luxury coach linking Lahore to Karachi via the M5/M9 corridor.',
  },
  {
    id: 'bus-dw-isb-pew',
    operatorCode: 'DW',
    operatorName: 'Daewoo Express',
    coachType: 'Daewoo Super Luxury',
    originCity: 'Islamabad',
    destinationCity: 'Peshawar',
    originTerminal: 'Daewoo Terminal, Rawalpindi / Islamabad',
    destinationTerminal: 'Haji Camp Daewoo Terminal, Peshawar',
    highway: 'M1 Motorway',
    travelHours: '2h 15m',
    distanceKm: 185,
    departureTimes: ['07:00 AM', '10:00 AM', '02:00 PM', '06:00 PM'],
    sampleFarePkr: 1350,
    amenities: ['M1 Express', 'AC Cabin', 'Refreshments', 'Terminal Lounge'],
    onlineBookingNote: 'Online E-Ticket (Sample schedule preview).',
    imageUrl: 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&w=1200&q=80',
    caption: 'Daewoo Express M1 Motorway shuttle connecting Islamabad and Peshawar in 2h 15m.',
  },
  {
    id: 'bus-rm-lhe-lyp',
    operatorCode: 'RM',
    operatorName: 'Road Master',
    coachType: 'Yutong Gold Class',
    originCity: 'Lahore',
    destinationCity: 'Faisalabad',
    originTerminal: 'Kalma Chowk / Thokar Terminal, Lahore',
    destinationTerminal: 'Abdullahpur Terminal, Faisalabad',
    highway: 'M3 Motorway',
    travelHours: '2h 05m',
    distanceKm: 155,
    departureTimes: ['07:30 AM', '10:30 AM', '01:30 PM', '04:30 PM', '07:30 PM'],
    sampleFarePkr: 1200,
    amenities: ['Yutong Gold', 'Wi-Fi', 'USB Charging', 'Refreshment Pack'],
    onlineBookingNote: 'Online E-Ticket (Sample schedule preview).',
    imageUrl: 'https://images.unsplash.com/photo-1494515843206-f3117d3f51b7?auto=format&fit=crop&w=1200&q=80',
    caption: 'Road Master Yutong Gold coach linking Lahore and Faisalabad via the M3 Motorway.',
  },
  {
    id: 'bus-bt-isb-swat',
    operatorCode: 'BT',
    operatorName: 'Bilal Travels & Niazi Express',
    coachType: 'Yutong Executive Coach',
    originCity: 'Islamabad',
    destinationCity: 'Swat (Mingora)',
    originTerminal: 'Faizabad Terminal, Islamabad',
    destinationTerminal: 'Mingora Bus Terminal, Swat',
    highway: 'M1 + Swat Expressway',
    travelHours: '3h 30m',
    distanceKm: 250,
    departureTimes: ['08:00 AM', '12:30 PM', '04:00 PM'],
    sampleFarePkr: 1950,
    amenities: ['Swat Expressway Route', 'Panoramic Windows', 'Reclining Seats', 'AC'],
    onlineBookingNote: 'Online E-Ticket (Sample schedule preview).',
    imageUrl: 'https://images.unsplash.com/photo-1519003722824-194d4455a60c?auto=format&fit=crop&w=1200&q=80',
    caption: 'Yutong Executive coach traveling the scenic Swat Expressway tunnels from Islamabad to Mingora.',
  },
];

export const PAKISTAN_RESTAURANTS: PakistanRestaurant[] = [
  {
    id: 'rest-lhe-haveli',
    name: 'Haveli Heritage Rooftop',
    city: 'Lahore',
    cityCode: 'LHE',
    area: 'Fort Road Food Street, Walled City, Lahore',
    cuisine: 'Mughlai & Traditional Lahori BBQ',
    signatureDishes: ['Mutton Kunna', 'Lahori Chargha', 'Patiala Seekh Kabab', 'Shahi Tukray'],
    hours: '1:00 PM – 12:30 AM',
    samplePriceForTwoPkr: 5500,
    rating: 4.9,
    description:
      'Iconic restored haveli overlooking the illuminated domes of Badshahi Mosque, serving slow-cooked Lahori heritage specialties and live charcoal BBQ.',
    imageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80',
    caption: 'Haveli Heritage Rooftop dining terrace overlooking Badshahi Mosque in Old Lahore.',
    isSample: true,
  },
  {
    id: 'rest-isb-monal',
    name: 'Margalla Ridge Panorama',
    city: 'Islamabad',
    cityCode: 'ISB',
    area: 'Pir Sohawa Road, Margalla Hills, Islamabad',
    cuisine: 'Pakistani Highland Grill & Continental',
    signatureDishes: ['Balochi Sajji', 'Peshawari Mutton Karahi', 'Afghani Pulao', 'Kashmiri Chai'],
    hours: '12:00 PM – 12:00 AM',
    samplePriceForTwoPkr: 6200,
    rating: 4.8,
    description:
      'Perched high in the Margalla Hills with open-air terraces framing panoramic sunset views across Islamabad.',
    imageUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80',
    caption: 'Open-air hill-crest dining in the Margalla Hills above Islamabad.',
    isSample: true,
  },
  {
    id: 'rest-khi-kolachi',
    name: 'Kolachi Seafront Grill',
    city: 'Karachi',
    cityCode: 'KHI',
    area: 'Do Darya, DHA Phase 8, Karachi',
    cuisine: 'Coastal Seafood & Sindhi/Peshawari Grill',
    signatureDishes: ['Grilled Red Snapper', 'Peshawari Charsi Karahi', 'Malai Boti', 'Kunafa'],
    hours: '5:00 PM – 1:00 AM',
    samplePriceForTwoPkr: 6500,
    rating: 4.9,
    description:
      'Waterfront boardwalk dining beside the Arabian Sea waves in Karachi, renowned for fresh coastal catch and smoky charcoal platters.',
    imageUrl: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1200&q=80',
    caption: 'Kolachi Seafront boardwalk dining right above the Arabian Sea in Karachi.',
    isSample: true,
  },
  {
    id: 'rest-pew-namak',
    name: 'Namak Mandi Charcoal House',
    city: 'Peshawar',
    cityCode: 'PEW',
    area: 'Namak Mandi Food Bazaar, Peshawar',
    cuisine: 'Pashtun Dumpukht & Karahi',
    signatureDishes: ['Mutton Namkeen Rosh', 'Dumpukht Lamb', 'Chapli Kabab', 'Peshawari Kahwa'],
    hours: '12:00 PM – 1:00 AM',
    samplePriceForTwoPkr: 4200,
    rating: 4.9,
    description:
      'Authentic Peshawar culinary institution specializing in slow-braised mutton rosh, hand-minced chapli kababs, and cardamom green tea.',
    imageUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80',
    caption: 'Traditional Pashtun charcoal grill and clay-pot rosh in Peshawar’s historic Namak Mandi.',
    isSample: true,
  },
  {
    id: 'rest-lhe-andaaz',
    name: 'Cuckoo’s Courtyard Kitchen',
    city: 'Lahore',
    cityCode: 'LHE',
    area: 'Roshnai Gate, Lahore',
    cuisine: 'Artisan Pakistani & Royal Mughlai',
    signatureDishes: ['Tawa Maghaz', 'Shahi Haleem', 'Chicken Makhni Handi', 'Rose Kulfi'],
    hours: '1:00 PM – 11:30 PM',
    samplePriceForTwoPkr: 5200,
    rating: 4.8,
    description:
      'Atmospheric heritage dining room filled with antique woodwork, carved balconies, and classic Lahore recipes.',
    imageUrl: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1200&q=80',
    caption: 'Lantern-lit heritage dining courtyard in Lahore’s historic Roshnai Gate quarter.',
    isSample: true,
  },
  {
    id: 'rest-khi-burns',
    name: 'Burns Road Royal Biryani & Nihari',
    city: 'Karachi',
    cityCode: 'KHI',
    area: 'Burns Road Food Street, Saddar, Karachi',
    cuisine: 'Heritage Karachi Street & Royal Cuisine',
    signatureDishes: ['Sindhi Mutton Biryani', 'Nalli Nihari', 'Bun Kabab', 'Zafrani Rabri'],
    hours: '12:00 PM – 2:00 AM',
    samplePriceForTwoPkr: 2800,
    rating: 4.8,
    description:
      'Celebrating Karachi’s legendary food boulevard with fragrant saffron biryani, slow-simmered nihari, and rich rabri desserts.',
    imageUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=1200&q=80',
    caption: 'Fragrant Sindhi biryani and slow-simmered Karachi classics on Burns Road.',
    isSample: true,
  },
];

export interface PakistanTrainRoute {
  id: string;
  trainCode: string;
  trainName: string;
  operatorName: string;
  classes: string[];
  originCity: string;
  destinationCity: string;
  originStation: string;
  destinationStation: string;
  travelHours: string;
  distanceKm: number;
  departureTime: string;
  sampleFarePkr: number;
  amenities: string[];
  imageUrl: string;
  caption: string;
  isSample: true;
}

export interface PakistanPrivateTransport {
  id: string;
  category: 'Executive Sedan' | '4x4 Mountain SUV' | 'Family Van' | 'VIP SUV' | 'Tour Coaster';
  vehicleName: string;
  capacityPassengers: number;
  luggageCapacity: string;
  driverIncluded: boolean;
  coverageCities: string[];
  typicalHours: string;
  sampleDailyRatePkr: number;
  features: string[];
  imageUrl: string;
  caption: string;
  isSample: true;
}

export const PAKISTAN_TRAINS: PakistanTrainRoute[] = [
  {
    id: 'train-green-line',
    trainCode: '5UP / 6DN',
    trainName: 'Green Line Express',
    operatorName: 'Pakistan Railways (Premier Online Express)',
    classes: ['AC Parlour', 'AC Business', 'AC Standard'],
    originCity: 'Karachi',
    destinationCity: 'Islamabad',
    originStation: 'Karachi Cantt Railway Station',
    destinationStation: 'Margalla Station, Islamabad',
    travelHours: '21h 45m',
    distanceKm: 1520,
    departureTime: '10:00 PM',
    sampleFarePkr: 7800,
    amenities: ['AC Parlour & Sleeper Berths', 'Onboard Meals & Chai', 'Wi-Fi Lounge', 'Bedding Pack'],
    imageUrl: 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=1200&q=80',
    caption: 'Green Line Express premier Pakistan Railways service connecting Karachi Cantt, Lahore, and Islamabad Margalla.',
    isSample: true,
  },
  {
    id: 'train-karakoram',
    trainCode: '41UP / 42DN',
    trainName: 'Karakoram Express',
    operatorName: 'Pakistan Railways',
    classes: ['AC Business', 'AC Standard', 'Economy'],
    originCity: 'Karachi',
    destinationCity: 'Lahore',
    originStation: 'Karachi Cantt Railway Station',
    destinationStation: 'Lahore Junction Railway Station',
    travelHours: '18h 15m',
    distanceKm: 1215,
    departureTime: '03:00 PM',
    sampleFarePkr: 5600,
    amenities: ['Limited Stops', 'AC Business Cabins', 'Dining Car', 'Online E-Ticket'],
    imageUrl: 'https://images.unsplash.com/photo-1515165562839-978bbcf18277?auto=format&fit=crop&w=1200&q=80',
    caption: 'Karakoram Express overnight limited-stop rail service between Karachi Cantt and Lahore Junction.',
    isSample: true,
  },
  {
    id: 'train-subak-kharam',
    trainCode: '103UP / 104DN',
    trainName: 'Subak Kharam Railcar',
    operatorName: 'Pakistan Railways',
    classes: ['AC Parlour', 'AC Standard', 'Economy'],
    originCity: 'Lahore',
    destinationCity: 'Islamabad (Rawalpindi)',
    originStation: 'Lahore Junction Railway Station',
    destinationStation: 'Rawalpindi Railway Station',
    travelHours: '4h 30m',
    distanceKm: 290,
    departureTime: '04:30 PM',
    sampleFarePkr: 1650,
    amenities: ['Daytime Scenic Railcar', 'AC Parlour Seats', 'Power Outlets', 'Tea Service'],
    imageUrl: 'https://images.unsplash.com/photo-1532105956626-9569c03602f6?auto=format&fit=crop&w=1200&q=80',
    caption: 'Subak Kharam daytime intercity railcar crossing the Potohar Plateau from Lahore to Rawalpindi/Islamabad.',
    isSample: true,
  },
  {
    id: 'train-tezgam',
    trainCode: '7UP / 8DN',
    trainName: 'Tezgam Express',
    operatorName: 'Pakistan Railways',
    classes: ['AC Business', 'AC Standard', 'Economy'],
    originCity: 'Rawalpindi / Islamabad',
    destinationCity: 'Multan & Karachi',
    originStation: 'Rawalpindi Railway Station',
    destinationStation: 'Multan Cantt / Karachi Cantt',
    travelHours: '23h 30m',
    distanceKm: 1545,
    departureTime: '08:00 AM',
    sampleFarePkr: 5400,
    amenities: ['Sleeper Compartments', 'Family Cabins', 'Dining Car', 'Online Seat Booking'],
    imageUrl: 'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=1200&q=80',
    caption: 'Tezgam Express linking Rawalpindi, Lahore, Multan, and Karachi across Pakistan’s main north–south rail spine.',
    isSample: true,
  },
  {
    id: 'train-shalimar',
    trainCode: '27UP / 28DN',
    trainName: 'Shalimar Express',
    operatorName: 'Pakistan Railways',
    classes: ['AC Parlour', 'AC Business', 'AC Standard'],
    originCity: 'Lahore',
    destinationCity: 'Faisalabad & Karachi',
    originStation: 'Lahore Junction Railway Station',
    destinationStation: 'Faisalabad / Karachi Cantt',
    travelHours: '18h 40m',
    distanceKm: 1280,
    departureTime: '06:00 AM',
    sampleFarePkr: 5800,
    amenities: ['AC Parlour Coaches', 'Faisalabad & Multan Stops', 'Hot Meals', 'Online E-Ticket'],
    imageUrl: 'https://images.unsplash.com/photo-1515165562839-978bbcf18277?auto=format&fit=crop&w=1200&q=80',
    caption: 'Shalimar Express linking Lahore, Faisalabad, Multan, and Karachi with AC Parlour & Business coaches.',
    isSample: true,
  },
  {
    id: 'train-jaffar',
    trainCode: '39UP / 40DN',
    trainName: 'Jaffar Express',
    operatorName: 'Pakistan Railways',
    classes: ['AC Business', 'AC Standard', 'Economy'],
    originCity: 'Quetta',
    destinationCity: 'Multan, Lahore & Rawalpindi',
    originStation: 'Quetta Railway Station',
    destinationStation: 'Lahore / Rawalpindi Station',
    travelHours: '26h 00m',
    distanceKm: 1450,
    departureTime: '09:00 AM',
    sampleFarePkr: 5900,
    amenities: ['Bolan Pass Scenic Route', 'AC Sleeper Berths', 'Dining Car'],
    imageUrl: 'https://images.unsplash.com/photo-1532105956626-9569c03602f6?auto=format&fit=crop&w=1200&q=80',
    caption: 'Jaffar Express climbing the dramatic Bolan Pass between Quetta, Multan, Lahore, and Rawalpindi.',
    isSample: true,
  },
];

export const PAKISTAN_PRIVATE_TRANSPORT: PakistanPrivateTransport[] = [
  {
    id: 'priv-sedan-civic',
    category: 'Executive Sedan',
    vehicleName: 'Toyota Corolla Altis / Honda Civic (Chauffeur)',
    capacityPassengers: 4,
    luggageCapacity: '2 large + 2 cabin bags',
    driverIncluded: true,
    coverageCities: ['Islamabad', 'Lahore', 'Karachi', 'Peshawar', 'Multan'],
    typicalHours: '4h – 12h city or motorway charter',
    sampleDailyRatePkr: 11500,
    features: ['Verified Chauffeur', 'Airport Pickup (ISB/LHE/KHI)', 'Dual-Zone AC', 'Door-to-Door'],
    imageUrl: 'https://images.unsplash.com/photo-1549317661-bd82c8e5c0be?auto=format&fit=crop&w=1200&q=80',
    caption: 'Chauffeur-driven executive sedan for Pakistani airport transfers and Lahore ↔ Islamabad M2 motorway rides.',
    isSample: true,
  },
  {
    id: 'priv-suv-prado',
    category: '4x4 Mountain SUV',
    vehicleName: 'Toyota Prado / Land Cruiser 4x4',
    capacityPassengers: 6,
    luggageCapacity: '4 large + 3 cabin bags',
    driverIncluded: true,
    coverageCities: ['Islamabad', 'Hunza', 'Skardu', 'Swat', 'Naran', 'Chitral'],
    typicalHours: 'Full-day northern expedition charter',
    sampleDailyRatePkr: 28000,
    features: ['Karakoram Highway Expert Driver', '4WD Mountain Rated', 'Hotel Pickup', 'Roof Rack'],
    imageUrl: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1200&q=80',
    caption: '4x4 Toyota Prado with seasoned mountain chauffeur for Hunza, Skardu, Deosai, and Swat valleys.',
    isSample: true,
  },
  {
    id: 'priv-van-grandcabin',
    category: 'Family Van',
    vehicleName: 'Toyota HiAce Grand Cabin (12-Seater)',
    capacityPassengers: 12,
    luggageCapacity: '8 large suitcases',
    driverIncluded: true,
    coverageCities: ['Islamabad', 'Murree', 'Lahore', 'Swat', 'Multan', 'Karachi'],
    typicalHours: 'Full-day family or group transfer',
    sampleDailyRatePkr: 18500,
    features: ['Spacious Family Seating', 'Dual AC', 'Motorway & Hill Certified Driver', 'USB Ports'],
    imageUrl: 'https://images.unsplash.com/photo-1570125909517-53cb21c89ff2?auto=format&fit=crop&w=1200&q=80',
    caption: 'Toyota HiAce Grand Cabin family van ideal for group journeys across Islamabad, Murree, Lahore, and Swat.',
    isSample: true,
  },
  {
    id: 'priv-vip-carnival',
    category: 'VIP SUV',
    vehicleName: 'Kia Carnival / Toyota Fortuner VIP',
    capacityPassengers: 6,
    luggageCapacity: '4 large bags',
    driverIncluded: true,
    coverageCities: ['Islamabad', 'Lahore', 'Karachi'],
    typicalHours: 'Point-to-point & corporate full-day',
    sampleDailyRatePkr: 24500,
    features: ['Executive Captain Chairs', 'Tinted Privacy Glass', 'Onboard Wi-Fi', 'Protocol Chauffeur'],
    imageUrl: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80',
    caption: 'VIP chauffeur-driven Fortuner / Carnival for executive city travel and motorway comfort in Pakistan.',
    isSample: true,
  },
  {
    id: 'priv-coaster-saloon',
    category: 'Tour Coaster',
    vehicleName: 'Toyota Coaster Saloon (22-Seater)',
    capacityPassengers: 22,
    luggageCapacity: '18 suitcases',
    driverIncluded: true,
    coverageCities: ['Lahore', 'Islamabad', 'Swat', 'Hunza', 'Multan', 'Karachi'],
    typicalHours: 'Multi-day corporate & family tour',
    sampleDailyRatePkr: 34000,
    features: ['22 Reclining Seats', 'PA Mic & Audio', 'Experienced Tour Driver', 'Dual Roof AC'],
    imageUrl: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1200&q=80',
    caption: '22-seater Toyota Coaster Saloon for university, corporate, and extended family tours across Pakistan.',
    isSample: true,
  },
];
