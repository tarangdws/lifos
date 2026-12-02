import { User } from '../users/user.model.js';
import { Session } from './session.model.js';
import { Subscription } from '../subscriptions/subscription.model.js';
import { AuditLog } from './auditLog.model.js';

export const authRepo = {
  findUserByEmail(email, includeSensitive = false) {
    const query = User.findOne({ email, deletedAt: null });
    if (includeSensitive) {
      query.select('+passwordHash +emailVerifyTokenHash +emailVerifyExpiresAt +passwordResetTokenHash +passwordResetExpiresAt');
    }
    return query;
  },

  findUserById(userId) {
    return User.findOne({ _id: userId, deletedAt: null });
  },

  findUserByGoogleId(googleId) {
    return User.findOne({ googleId, deletedAt: null });
  },

  findUserByVerifyTokenHash(tokenHash) {
    return User.findOne({
      emailVerifyTokenHash: tokenHash,
      emailVerifyExpiresAt: { $gt: new Date() },
      deletedAt: null,
    }).select('+emailVerifyTokenHash +emailVerifyExpiresAt');
  },

  findUserByResetTokenHash(tokenHash) {
    return User.findOne({
      passwordResetTokenHash: tokenHash,
      passwordResetExpiresAt: { $gt: new Date() },
      deletedAt: null,
    }).select('+passwordResetTokenHash +passwordResetExpiresAt');
  },

  createUser(data) {
    return User.create(data);
  },

  createDefaultSubscription(userId) {
    return Subscription.create({ userId, plan: 'free', status: 'active' });
  },

  findSubscriptionByUserId(userId) {
    return Subscription.findOne({ userId }).lean();
  },

  createSession(data) {
    return Session.create(data);
  },

  findSessionByTokenHash(refreshTokenHash) {
    return Session.findOne({ refreshTokenHash });
  },

  revokeSessionById(sessionId) {
    return Session.findByIdAndUpdate(sessionId, { revokedAt: new Date() });
  },

  revokeAllUserSessions(userId) {
    return Session.updateMany({ userId, revokedAt: null }, { revokedAt: new Date() });
  },

  createAuditLog(data) {
    return AuditLog.create(data);
  },
};
