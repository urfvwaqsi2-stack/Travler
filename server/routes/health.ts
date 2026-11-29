import { Router } from 'express';
import { getProviderStatus } from '../config/env.js';

export const healthRouter = Router();

healthRouter.get('/', (_req, res) => {
  res.json({
    ok: true,
    service: 'roamora-api',
    timestamp: new Date().toISOString(),
    providers: getProviderStatus(),
  });
});
