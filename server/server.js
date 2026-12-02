import app from './src/app.js';
import { env } from './src/config/env.js';
import { prisma } from './src/utils/prisma.js';

const server = app.listen(env.port, () => console.log(`AuthFlow API on :${env.port}`));

const shutdown = async () => {
  server.close();
  await prisma.$disconnect();
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
