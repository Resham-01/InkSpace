import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { issueCsrfToken, verifyCsrf } from './middleware/csrf.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
// Route modules are added in the next steps.

const app = express();

app.use(helmet());
app.use(cors({ origin: env.clientUrl, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use(issueCsrfToken);
app.use('/api', verifyCsrf);

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

// app.use('/api/auth', authRoutes);
// app.use('/api/posts', postRoutes);
// app.use('/api/users', userRoutes);
// app.use('/api/admin', adminRoutes);
// app.use('/api/categories', categoryRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
