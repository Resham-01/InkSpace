import { ZodError } from 'zod';
import { env } from '../config/env.js';

export const notFound = (_req, res) => res.status(404).json({ message: 'Route not found' });

export const errorHandler = (err, _req, res, _next) => {
  if (err instanceof ZodError) {
    return res.status(400).json({
      message: 'Validation failed',
      errors: err.issues.map((i) => ({ field: i.path.join('.'), message: i.message })),
    });
  }
  if (err.code === 'P2002') return res.status(409).json({ message: 'Resource already exists' });
  if (err.code === 'P2025') return res.status(404).json({ message: 'Resource not found' });

  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({
    message: status === 500 ? 'Internal server error' : err.message,
    ...(!env.isProd && status === 500 ? { stack: err.stack } : {}),
  });
};
