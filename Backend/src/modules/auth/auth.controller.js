import { demoLoginEnabled, env, isProd } from '../../config/env.js';
import { ApiError } from '../../utils/ApiError.js';
import * as authService from './auth.service.js';

const COOKIE_NAME = 'qless_rt';
const cookieOptions = {
  httpOnly: true,
  secure: env.COOKIE_SECURE ?? isProd,
  sameSite: 'strict',
  path: '/api/auth',
};

const sendSession = (res, status, { user, accessToken, refreshToken }) => {
  res.cookie(COOKIE_NAME, refreshToken, { ...cookieOptions, maxAge: env.REFRESH_TOKEN_DAYS * 86_400_000 });
  res.status(status).json({ user, accessToken });
};

export const register = async (req, res) => sendSession(res, 201, await authService.register(req.body));

export const login = async (req, res) => sendSession(res, 200, await authService.login(req.body));

export const demoStatus = (req, res) => res.json({ enabled: demoLoginEnabled });

export const demoLogin = async (req, res) => {
  if (!demoLoginEnabled) throw ApiError.notFound('Demo sign-in is turned off');
  sendSession(res, 200, await authService.demoLogin(req.body));
};

export const refresh = async (req, res) => {
  try {
    sendSession(res, 200, await authService.refresh(req.cookies[COOKIE_NAME]));
  } catch (err) {
    res.clearCookie(COOKIE_NAME, cookieOptions);
    throw err;
  }
};

export const logout = async (req, res) => {
  await authService.logout(req.cookies[COOKIE_NAME]);
  res.clearCookie(COOKIE_NAME, cookieOptions);
  res.status(204).end();
};

export const me = async (req, res) => res.json({ user: await authService.getMe(req.user.id) });

export const updateProfile = async (req, res) => res.json({ user: await authService.updateProfile(req.user.id, req.body) });

export const changePassword = async (req, res) =>
  sendSession(res, 200, await authService.changePassword(req.user.id, req.body));
