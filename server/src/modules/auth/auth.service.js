import crypto from 'node:crypto';
import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env.js';
import { ApiError } from '../../utils/ApiError.js';
import { sendEmail } from '../../utils/mailer.js';
import { authRepo } from './auth.repo.js';

const REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function generateOpaqueToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString('hex');
}

function signAccessToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), role: user.role },
    env.JWT_ACCESS_SECRET,
    { expiresIn: env.JWT_ACCESS_EXPIRES_IN }
  );
}

function signRefreshToken(user, sessionId) {
  return jwt.sign(
    { sub: user._id.toString(), sid: sessionId, jti: generateOpaqueToken(16) },
    env.JWT_REFRESH_SECRET,
    { expiresIn: env.JWT_REFRESH_EXPIRES_IN }
  );
}

export function sanitizeUser(user, subscription = null) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    avatarUrl: user.avatarUrl,
    role: user.role,
    isEmailVerified: user.isEmailVerified,
    preferences: user.preferences,
    plan: subscription?.plan || 'free',
    createdAt: user.createdAt,
  };
}

async function issueSessionTokens(user, meta = {}) {
  const rawRefresh = generateOpaqueToken(32);
  const refreshTokenHash = hashToken(rawRefresh);
  const expiresAt = new Date(Date.now() + REFRESH_TTL_MS);

  const session = await authRepo.createSession({
    userId: user._id,
    refreshTokenHash,
    userAgent: meta.userAgent || '',
    ipAddress: meta.ipAddress || '',
    expiresAt,
  });

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user, session._id.toString());

  // Store hash of the signed JWT refresh token so rotation matches incoming cookie
  session.refreshTokenHash = hashToken(refreshToken);
  await session.save();

  return { accessToken, refreshToken };
}

export const authService = {
  async register({ name, email, password }, meta = {}) {
    const existing = await authRepo.findUserByEmail(email);
    if (existing) {
      throw new ApiError(409, 'An account with this email already exists', 'EMAIL_IN_USE');
    }

    const passwordHash = await argon2.hash(password, { type: argon2.argon2id });
    const rawVerifyToken = generateOpaqueToken(24);

    const user = await authRepo.createUser({
      name,
      email,
      passwordHash,
      emailVerifyTokenHash: hashToken(rawVerifyToken),
      emailVerifyExpiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });

    const subscription = await authRepo.createDefaultSubscription(user._id);
    const tokens = await issueSessionTokens(user, meta);

    await authRepo.createAuditLog({
      userId: user._id,
      action: 'AUTH_REGISTER',
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });

    await sendEmail({
      to: user.email,
      subject: 'Verify your LIFOS account',
      text: `Welcome to LIFOS!\nVerify your email at: ${env.CLIENT_URL}/verify-email?token=${rawVerifyToken}`,
    });

    return {
      user: sanitizeUser(user, subscription),
      ...tokens,
    };
  },

  async login({ email, password }, meta = {}) {
    const user = await authRepo.findUserByEmail(email, true);
    if (!user || !user.passwordHash) {
      throw new ApiError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
    }

    const valid = await argon2.verify(user.passwordHash, password);
    if (!valid) {
      throw new ApiError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
    }

    const subscription = await authRepo.findSubscriptionByUserId(user._id);
    const tokens = await issueSessionTokens(user, meta);

    await authRepo.createAuditLog({
      userId: user._id,
      action: 'AUTH_LOGIN',
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });

    return {
      user: sanitizeUser(user, subscription),
      ...tokens,
    };
  },

  async refresh(incomingRefreshToken, meta = {}) {
    if (!incomingRefreshToken) {
      throw new ApiError(401, 'Refresh token missing', 'UNAUTHORIZED');
    }

    let payload;
    try {
      payload = jwt.verify(incomingRefreshToken, env.JWT_REFRESH_SECRET);
    } catch {
      throw new ApiError(401, 'Invalid or expired refresh token', 'TOKEN_EXPIRED');
    }

    const tokenHash = hashToken(incomingRefreshToken);
    const session = await authRepo.findSessionByTokenHash(tokenHash);

    if (!session) {
      throw new ApiError(401, 'Session not found', 'UNAUTHORIZED');
    }

    // Reuse detection: if a revoked token is reused, revoke all sessions for this user
    if (session.revokedAt) {
      await authRepo.revokeAllUserSessions(session.userId);
      throw new ApiError(401, 'Refresh token reuse detected. Please log in again.', 'TOKEN_REUSE');
    }

    if (session.expiresAt < new Date()) {
      throw new ApiError(401, 'Session expired', 'TOKEN_EXPIRED');
    }

    const user = await authRepo.findUserById(payload.sub);
    if (!user) {
      throw new ApiError(401, 'User not found', 'UNAUTHORIZED');
    }

    await authRepo.revokeSessionById(session._id);
    const tokens = await issueSessionTokens(user, meta);
    const subscription = await authRepo.findSubscriptionByUserId(user._id);

    return {
      user: sanitizeUser(user, subscription),
      ...tokens,
    };
  },

  async logout(incomingRefreshToken, userId, meta = {}) {
    if (incomingRefreshToken) {
      const session = await authRepo.findSessionByTokenHash(hashToken(incomingRefreshToken));
      if (session && !session.revokedAt) {
        await authRepo.revokeSessionById(session._id);
      }
    }

    if (userId) {
      await authRepo.createAuditLog({
        userId,
        action: 'AUTH_LOGOUT',
        ipAddress: meta.ipAddress,
        userAgent: meta.userAgent,
      });
    }
  },

  async verifyEmail(rawToken) {
    const user = await authRepo.findUserByVerifyTokenHash(hashToken(rawToken));
    if (!user) {
      throw new ApiError(400, 'Invalid or expired verification token', 'INVALID_TOKEN');
    }

    user.isEmailVerified = true;
    user.emailVerifyTokenHash = null;
    user.emailVerifyExpiresAt = null;
    await user.save();

    return { verified: true };
  },

  async forgotPassword(email) {
    const user = await authRepo.findUserByEmail(email);
    if (!user) {
      // Do not reveal whether the email exists
      return { sent: true };
    }

    const rawResetToken = generateOpaqueToken(24);
    user.passwordResetTokenHash = hashToken(rawResetToken);
    user.passwordResetExpiresAt = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();

    await sendEmail({
      to: user.email,
      subject: 'Reset your LIFOS password',
      text: `Reset your password at: ${env.CLIENT_URL}/reset-password?token=${rawResetToken}\nThis link expires in 1 hour.`,
    });

    return { sent: true };
  },

  async resetPassword({ token, password }) {
    const user = await authRepo.findUserByResetTokenHash(hashToken(token));
    if (!user) {
      throw new ApiError(400, 'Invalid or expired password reset token', 'INVALID_TOKEN');
    }

    user.passwordHash = await argon2.hash(password, { type: argon2.argon2id });
    user.passwordResetTokenHash = null;
    user.passwordResetExpiresAt = null;
    await user.save();

    await authRepo.revokeAllUserSessions(user._id);

    await authRepo.createAuditLog({
      userId: user._id,
      action: 'AUTH_PASSWORD_RESET',
    });

    return { reset: true };
  },

  async getMe(userId) {
    const user = await authRepo.findUserById(userId);
    if (!user) {
      throw new ApiError(404, 'User not found', 'NOT_FOUND');
    }
    const subscription = await authRepo.findSubscriptionByUserId(user._id);
    return sanitizeUser(user, subscription);
  },

  async deleteAccount(userId, meta = {}) {
    const user = await authRepo.findUserById(userId);
    if (!user) {
      throw new ApiError(404, 'User not found', 'NOT_FOUND');
    }

    user.deletedAt = new Date();
    user.email = `deleted_${user._id}_${user.email}`;
    await user.save();
    await authRepo.revokeAllUserSessions(user._id);

    await authRepo.createAuditLog({
      userId: user._id,
      action: 'AUTH_ACCOUNT_DELETED',
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });
  },

  getGoogleAuthUrl() {
    if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
      throw new ApiError(
        501,
        'Google OAuth is not configured yet. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in server/.env.',
        'OAUTH_NOT_CONFIGURED'
      );
    }

    const params = new URLSearchParams({
      client_id: env.GOOGLE_CLIENT_ID,
      redirect_uri: env.GOOGLE_CALLBACK_URL,
      response_type: 'code',
      scope: 'openid email profile',
      access_type: 'offline',
      prompt: 'consent',
    });

    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  },

  async handleGoogleCallback(code, meta = {}) {
    if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
      throw new ApiError(501, 'Google OAuth is not configured', 'OAUTH_NOT_CONFIGURED');
    }

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: env.GOOGLE_CLIENT_ID,
        client_secret: env.GOOGLE_CLIENT_SECRET,
        redirect_uri: env.GOOGLE_CALLBACK_URL,
        grant_type: 'authorization_code',
      }),
    });

    if (!tokenRes.ok) {
      throw new ApiError(401, 'Google authentication failed', 'OAUTH_FAILED');
    }

    const tokenData = await tokenRes.json();
    const profileRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    if (!profileRes.ok) {
      throw new ApiError(401, 'Failed to fetch Google profile', 'OAUTH_FAILED');
    }

    const profile = await profileRes.json();
    let user = await authRepo.findUserByGoogleId(profile.id);

    if (!user) {
      user = await authRepo.findUserByEmail(profile.email.toLowerCase());
      if (user) {
        user.googleId = profile.id;
        user.avatarUrl = user.avatarUrl || profile.picture || null;
        user.isEmailVerified = true;
        await user.save();
      } else {
        user = await authRepo.createUser({
          name: profile.name || 'LIFOS User',
          email: profile.email.toLowerCase(),
          googleId: profile.id,
          avatarUrl: profile.picture || null,
          isEmailVerified: true,
        });
        await authRepo.createDefaultSubscription(user._id);
      }
    }

    const tokens = await issueSessionTokens(user, meta);
    await authRepo.createAuditLog({
      userId: user._id,
      action: 'AUTH_GOOGLE_LOGIN',
      ipAddress: meta.ipAddress,
      userAgent: meta.userAgent,
    });

    return tokens;
  },
};
