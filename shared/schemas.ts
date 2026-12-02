import { z } from 'zod';

const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;
const iataCodeRegex = /^[A-Za-z]{3}$/;

export const cabinClassEnum = z.enum(['economy', 'premium_economy', 'business', 'first']);
export const tripTypeEnum = z.enum(['one_way', 'round_trip']);

export const flightSearchSchema = z
  .object({
    origin: z
      .string()
      .trim()
      .regex(iataCodeRegex, 'Origin must be a 3-letter IATA airport code (e.g. KHI)')
      .transform((v) => v.toUpperCase()),
    destination: z
      .string()
      .trim()
      .regex(iataCodeRegex, 'Destination must be a 3-letter IATA airport code (e.g. ISB)')
      .transform((v) => v.toUpperCase()),
    departureDate: z.string().regex(isoDateRegex, 'Departure date must be YYYY-MM-DD'),
    returnDate: z.string().regex(isoDateRegex, 'Return date must be YYYY-MM-DD').optional().or(z.literal('')),
    tripType: tripTypeEnum.default('round_trip'),
    passengers: z.coerce.number().int().min(1, 'At least 1 passenger is required').max(9, 'Maximum 9 passengers'),
    cabinClass: cabinClassEnum.default('economy'),
    preferredAirline: z
      .string()
      .trim()
      .regex(/^[A-Za-z0-9]{2}$/, 'Airline IATA code must be 2 characters (e.g. PK, PA)')
      .transform((v) => v.toUpperCase())
      .optional()
      .or(z.literal('')),
  })
  .superRefine((data, ctx) => {
    if (data.origin === data.destination) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['destination'],
        message: 'Destination airport must differ from origin airport',
      });
    }
    if (data.tripType === 'round_trip') {
      if (!data.returnDate) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['returnDate'],
          message: 'Return date is required for round-trip flights',
        });
      } else if (data.returnDate < data.departureDate) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['returnDate'],
          message: 'Return date cannot be earlier than departure date',
        });
      }
    }
  });

export const hotelSearchSchema = z
  .object({
    cityCode: z
      .string()
      .trim()
      .min(3, 'Enter a 3-letter city/airport IATA code (e.g. PAR, NYC, TYO)')
      .max(3, 'Use a 3-letter IATA city code (e.g. PAR)')
      .transform((v) => v.toUpperCase()),
    checkInDate: z.string().regex(isoDateRegex, 'Check-in date must be YYYY-MM-DD'),
    checkOutDate: z.string().regex(isoDateRegex, 'Check-out date must be YYYY-MM-DD'),
    rooms: z.coerce.number().int().min(1, 'At least 1 room is required').max(8, 'Maximum 8 rooms'),
    adults: z.coerce.number().int().min(1, 'At least 1 adult is required').max(16, 'Maximum 16 adults'),
    children: z.coerce.number().int().min(0).max(12).default(0),
  })
  .superRefine((data, ctx) => {
    if (data.checkOutDate <= data.checkInDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['checkOutDate'],
        message: 'Check-out date must be after check-in date',
      });
    }
  });

export const passengerDetailSchema = z.object({
  title: z.enum(['mr', 'mrs', 'ms', 'miss', 'dr']),
  givenName: z.string().trim().min(1, 'First name is required').max(80),
  familyName: z.string().trim().min(1, 'Last name is required').max(80),
  bornOn: z.string().regex(isoDateRegex, 'Date of birth must be YYYY-MM-DD'),
  email: z.string().trim().email('Valid email is required'),
  phoneNumber: z.string().trim().min(7, 'Valid phone number is required').max(30),
  gender: z.enum(['m', 'f']),
});

export const flightBookSchema = z.object({
  offerId: z.string().trim().min(1, 'Flight offer ID is required'),
  passengers: z.array(passengerDetailSchema).min(1).max(9),
});

export const hotelBookSchema = z.object({
  offerId: z.string().trim().min(1, 'Hotel offer ID is required'),
  guest: z.object({
    title: z.enum(['MR', 'MRS', 'MS', 'DR']).default('MR'),
    firstName: z.string().trim().min(1, 'First name is required').max(80),
    lastName: z.string().trim().min(1, 'Last name is required').max(80),
    email: z.string().trim().email('Valid email is required'),
    phone: z.string().trim().min(7, 'Valid phone number is required').max(30),
  }),
});

export const itineraryStopInputSchema = z.object({
  id: z.string().uuid().optional(),
  destination_id: z.string().uuid().nullable().optional(),
  title: z.string().trim().min(1, 'Stop title is required').max(140),
  location_name: z.string().trim().min(1, 'Location is required').max(140),
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
  stop_order: z.number().int().min(0),
  arrival_date: z.string().regex(isoDateRegex).nullable().optional(),
  departure_date: z.string().regex(isoDateRegex).nullable().optional(),
  notes: z.string().max(2000).nullable().optional(),
  hotel_booking_id: z.string().uuid().nullable().optional(),
  flight_booking_id: z.string().uuid().nullable().optional(),
  external_hotel_ref: z.string().max(120).nullable().optional(),
  external_flight_ref: z.string().max(120).nullable().optional(),
  estimated_cost: z.coerce.number().min(0).default(0),
});

export const itineraryCreateSchema = z
  .object({
    title: z.string().trim().min(2, 'Itinerary title is required').max(140),
    description: z.string().max(1000).optional().default(''),
    start_date: z.string().regex(isoDateRegex).nullable().optional(),
    end_date: z.string().regex(isoDateRegex).nullable().optional(),
    currency: z.string().trim().length(3).default('USD'),
    stops: z.array(itineraryStopInputSchema).optional().default([]),
  })
  .superRefine((data, ctx) => {
    if (data.start_date && data.end_date && data.end_date < data.start_date) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['end_date'],
        message: 'End date cannot precede start date',
      });
    }
  });

export const paymentInitiateSchema = z.object({
  bookingId: z.string().uuid('Valid booking ID is required'),
});

export const bankPaymentSchema = z.object({
  bookingId: z.string().trim().min(1, 'Valid booking ID is required'),
  bankCode: z.string().trim().min(2, 'Select a Pakistani bank or online bank').max(32),
  bankName: z.string().trim().min(2, 'Bank name is required').max(120),
  channel: z.enum([
    'Raast Instant Transfer',
    'Online Banking / IBFT',
    'Mobile Wallet App',
    'Branch / ATM Deposit',
  ]),
  accountHolderName: z.string().trim().min(2, 'Account holder name is required').max(120),
  accountLast4: z
    .string()
    .trim()
    .regex(/^(\d{4})?$/, 'Enter up to 4 digits only')
    .optional()
    .or(z.literal('')),
  transactionReference: z.string().trim().min(3, 'Enter Bank TID or Reference ID').max(80),
});

export const contactInquirySchema = z.object({
  name: z.string().trim().min(2, 'Name is required').max(120),
  email: z.string().trim().email('Valid email address is required'),
  subject: z.string().trim().min(3, 'Subject is required').max(160),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(3000),
});

export const profileUpdateSchema = z.object({
  full_name: z.string().trim().min(2, 'Full name must be at least 2 characters').max(120),
  phone: z.string().trim().max(30).optional().or(z.literal('')),
  preferred_currency: z.enum(['USD', 'EUR', 'GBP', 'ZAR']).default('USD'),
});

export const loginSchema = z.object({
  email: z.string().trim().email('A valid email address is required'),
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(120),
  email: z.string().trim().email('A valid email address is required'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
});

export const verifyOtpSchema = z.object({
  email: z.string().trim().email('A valid email address is required'),
  otp: z.string().trim().regex(/^\d{6}$/, 'Enter the 6-digit OTP code'),
  purpose: z.enum(['register', 'login']),
  challengeToken: z.string().optional(),
});

export const resendOtpSchema = z.object({
  email: z.string().trim().email('A valid email address is required'),
  purpose: z.enum(['register', 'login']),
  challengeToken: z.string().optional(),
});

export const reviewCreateSchema = z.object({
  destination_id: z.string().uuid().nullable().optional(),
  hotel_id: z.string().uuid().nullable().optional(),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().min(2).max(120),
  comment: z.string().trim().min(5).max(1500),
});

export type FlightSearchInput = z.infer<typeof flightSearchSchema>;
export type HotelSearchInput = z.infer<typeof hotelSearchSchema>;
export type FlightBookInput = z.infer<typeof flightBookSchema>;
export type HotelBookInput = z.infer<typeof hotelBookSchema>;
export type ItineraryCreateInput = z.infer<typeof itineraryCreateSchema>;
export type ItineraryStopInput = z.infer<typeof itineraryStopInputSchema>;
export type ContactInquiryInput = z.infer<typeof contactInquirySchema>;
export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ReviewCreateInput = z.infer<typeof reviewCreateSchema>;
export type BankPaymentSubmitInput = z.infer<typeof bankPaymentSchema>;
