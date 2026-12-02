import { env } from '../../config/env.js';
import { ApiResponse } from '../../utils/ApiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { authService } from './auth.service.js';

const COOKIE_BASE = {
  httpOnly: true,
  secure: env.NODE_ENV === 'production',
  sameSite: 'lax',
};

function setAuthCookies(res, { accessToken, refreshToken }) {
  res.cookie('lifos_access_token', accessToken, {
    ...COOKIE_BASE,
    maxAge: 15 * 60 * 1000,
  });
  res.cookie('lifos_refresh_token', refreshToken, {
    ...COOKIE_BASE,
    path: '/api/v1/auth',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

function clearAuthCookies(res) {
  res.clearCookie('lifos_access_token', COOKIE_BASE);
  res.clearCookie('lifos_refresh_token', { ...COOKIE_BASE, path: '/api/v1/auth' });
}

function getRequestMeta(req) {
  return {
    ipAddress: req.ip,
    userAgent: req.get('user-agent') || '',
  };
}

export const authController = {
  register: asyncHandler(async (req, res) => {
    const result = await authService.register(req.body, getRequestMeta(req));
    setAuthCookies(res, result);
    return ApiResponse.send(res, 201, 'Account registered successfully', { user: result.user });
  }),

  login: asyncHandler(async (req, res) => {
    const result = await authService.login(req.body, getRequestMeta(req));
    setAuthCookies(res, result);
    return ApiResponse.send(res, 200, 'Logged in successfully', { user: result.user });
  }),

  refresh: asyncHandler(async (req, res) => {
    const refreshToken = req.cookies?.lifos_refresh_token;
    const result = await authService.refresh(refreshToken, getRequestMeta(req));
    setAuthCookies(res, result);
    return ApiResponse.send(res, 200, 'Session refreshed', { user: result.user });
  }),

  logout: asyncHandler(async (req, res) => {
    await authService.logout(req.cookies?.lifos_refresh_token, req.user?._id, getRequestMeta(req));
    clearAuthCookies(res);
    return ApiResponse.send(res, 200, 'Logged out successfully');
  }),

  verifyEmail: asyncHandler(async (req, res) => {
    const result = await authService.verifyEmail(req.body.token);
    return ApiResponse.send(res, 200, 'Email verified successfully', result);
  }),

  forgotPassword: asyncHandler(async (req, res) => {
    const result = await authService.forgotPassword(req.body.email);
    return ApiResponse.send(res, 200, 'If an account exists, a reset link has been sent.', result);
  }),

  resetPassword: asyncHandler(async (req, res) => {
    const result = await authService.resetPassword(req.body);
    return ApiResponse.send(res, 200, 'Password reset successfully', result);
  }),

  me: asyncHandler(async (req, res) => {
    const user = await authService.getMe(req.user._id);
    return ApiResponse.send(res, 200, 'Current user fetched', { user });
  }),

  deleteAccount: asyncHandler(async (req, res) => {
    await authService.deleteAccount(req.user._id, getRequestMeta(req));
    clearAuthCookies(res);
    return ApiResponse.send(res, 200, 'Account deleted successfully');
  }),

  googleRedirect: asyncHandler(async (req, res) => {
    const url = authService.getGoogleAuthUrl();
    return res.redirect(url);
  }),

  googleCallback: asyncHandler(async (req, res) => {
    const { code } = req.query;
    const tokens = await authService.handleGoogleCallback(code, getRequestMeta(req));
    setAuthCookies(res, tokens);
    return res.redirect(`${env.CLIENT_URL}/dashboard`);
  }),
};
