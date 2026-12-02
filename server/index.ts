import { createApp } from './app.js';
import { env } from './config/env.js';

const app = createApp();

app.listen(env.port, () => {
  console.log(`[TripWise API] Listening on http://localhost:${env.port}`);
});
