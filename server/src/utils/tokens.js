import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

// Short-lived access token (JWT). Role is re-read from DB on each request.
export const signAccessToken = (user) =>
  jwt.sign({ sub: user.id }, env.jwtAccessSecret, { expiresIn: env.jwtAccessExpiresIn });

// Opaque random token for refresh / reset flows. Only its SHA-256 hash is stored.
export const generateOpaqueToken = () => crypto.randomBytes(48).toString('hex');
export const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

export const cookieOptions = (maxAgeMs) => ({
  httpOnly: true,
  secure: env.isProd,
  sameSite: 'strict',
  maxAge: maxAgeMs,
  path: '/',
});
