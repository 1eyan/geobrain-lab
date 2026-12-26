import { dev } from 'astro';

// Keep live editing on the local computer. No Git or hosting actions.
await dev({
  server: { host: '127.0.0.1', port: 4321, open: !process.argv.includes('--no-open') },
  devToolbar: { enabled: false },
});
