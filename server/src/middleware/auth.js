import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { prisma } from '../utils/prisma.js';
import { AppError } from '../utils/AppError.js';

// 1) Verify JWT from HttpOnly cookie, then load the CURRENT user from the DB
//    (so role changes / deleted accounts take effect immediately).
export const authenticateToken = async (req, _res, next) => {
  try {
    const token = req.cookies?.accessToken;
    if (!token) throw new AppError(401, 'Authentication required');

    let payload;
    try {
      payload = jwt.verify(token, env.jwtAccessSecret);
    } catch (err) {
      throw new AppError(401, err.name === 'TokenExpiredError' ? 'Token expired' : 'Invalid token');
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, fullName: true, email: true, role: true },
    });
    if (!user) throw new AppError(401, 'User no longer exists');

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

// 2) Allow only listed roles. Usage: authorizeRoles('ADMIN', 'AUTHOR')
export const authorizeRoles = (...roles) => (req, _res, next) => {
  if (!req.user) return next(new AppError(401, 'Authentication required'));
  if (!roles.includes(req.user.role)) return next(new AppError(403, 'Insufficient permissions'));
  next();
};

// 3) Owner-or-admin check for a post identified by :id
export const authorizePostOwner = async (req, _res, next) => {
  try {
    const post = await prisma.post.findUnique({ where: { id: req.params.id } });
    if (!post) throw new AppError(404, 'Post not found');
    if (req.user.role !== 'ADMIN' && post.authorId !== req.user.id) {
      throw new AppError(403, 'You can only modify your own posts');
    }
    req.post = post;
    next();
  } catch (err) {
    next(err);
  }
};
