import { createApp } from './app';
import { closeDb, getDbPath } from './db';

const port = Number(process.env.PORT || 4000);
const host = process.env.HOST || '0.0.0.0';
const app = createApp();

const server = app.listen(port, host, () => {
  console.log(`MadeRoot is listening on http://localhost:${port}`);
  console.log(`SQLite database: ${getDbPath()}`);
});

function shutdown(signal: string) {
  console.log(`\n${signal} received — closing MadeRoot cleanly.`);
  server.close(() => {
    closeDb();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 5000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
