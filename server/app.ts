import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { apiRateLimiter } from './middleware/rateLimit.js';
import { adminRouter } from './routes/admin.js';
import { authRouter } from './routes/auth.js';
import { bookingsRouter } from './routes/bookings.js';
import { contactRouter } from './routes/contact.js';
import { destinationsRouter } from './routes/destinations.js';
import { flightsRouter } from './routes/flights.js';
import { healthRouter } from './routes/health.js';
import { hotelsRouter } from './routes/hotels.js';
import { itinerariesRouter } from './routes/itineraries.js';
import { paymentsRouter } from './routes/payments.js';
import { seatsRouter } from './routes/seats.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.use(helmet());
  const allowedOrigins =
    env.nodeEnv === 'production'
      ? [env.appUrl]
      : [env.appUrl, 'http://localhost:5173', 'http://127.0.0.1:5173'];
  app.use(
    cors({
      origin: allowedOrigins,
      credentials: true,
    }),
  );

  // PayFast ITN webhooks send application/x-www-form-urlencoded
  app.use(express.urlencoded({ extended: false, limit: '256kb' }));
  app.use(express.json({ limit: '1mb' }));

  app.use('/api/health', healthRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/payments', paymentsRouter);
  app.use('/api', apiRateLimiter);
  app.use('/api/flights', flightsRouter);
  app.use('/api/hotels', hotelsRouter);
  app.use('/api/bookings', bookingsRouter);
  app.use('/api/seats', seatsRouter);
  app.use('/api/itineraries', itinerariesRouter);
  app.use('/api/destinations', destinationsRouter);
  app.use('/api/contact', contactRouter);
  app.use('/api/admin', adminRouter);

  app.use('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found' });
  });

  app.use(errorHandler);
  return app;
}
