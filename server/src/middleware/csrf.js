import crypto from 'crypto';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

// Double-submit cookie CSRF protection.
// Server sets a readable `csrfToken` cookie; client echoes it in `X-CSRF-Token`.
export const issueCsrfToken = (req, res, next) => {
  if (!req.cookies.csrfToken) {
    res.cookie('csrfToken', crypto.randomBytes(24).toString('hex'), {
      httpOnly: false, // must be readable by JS to echo in the header
      secure: env.isProd,
      sameSite: 'strict',
      path: '/',
    });
  }
  next();
};

export const verifyCsrf = (req, _res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const cookie = req.cookies.csrfToken;
  const header = req.get('x-csrf-token');
  if (!cookie || !header || cookie !== header) return next(new AppError(403, 'Invalid CSRF token'));
  next();
};
