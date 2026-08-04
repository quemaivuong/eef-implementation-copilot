// Server entrypoint.

import { createApp } from './app.js';
import { config } from './config.js';

const app = createApp();

app.listen(config.port, () => {
  console.log(`EEF Implementation Co-Pilot API on http://localhost:${config.port} (provider: ${config.provider})`);
});
