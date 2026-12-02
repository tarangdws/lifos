import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { User } from '../modules/users/user.model.js';

/**
 * Verify JWT access token from HttpOnly cookie or Authorization Bearer header.
 */
export const requireAuth = asyncHandler(async (req, res, next) => {
  const bearer = req.headers.authorization;
  const headerToken = bearer?.startsWith('Bearer ') ? bearer.slice(7) : null;
  const token = req.cookies?.lifos_access_token || headerToken;

  if (!token) {
    throw new ApiError(401, 'Authentication required', 'UNAUTHORIZED');
  }

  let payload;
  try {
    payload = jwt.verify(token, env.JWT_ACCESS_SECRET);
  } catch {
    throw new ApiError(401, 'Invalid or expired access token', 'TOKEN_EXPIRED');
  }

  const user = await User.findOne({ _id: payload.sub, deletedAt: null }).lean();
  if (!user) {
    throw new ApiError(401, 'User account not found', 'UNAUTHORIZED');
  }

  req.user = user;
  next();
});
