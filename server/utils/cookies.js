const { env } = require('../config/env');

const AUTH_COOKIE = 'gh_token';

const cookieOptions = (maxAgeMs) => ({
  httpOnly: true,
  secure: env.isProduction,
  sameSite: 'lax',
  path: '/',
  ...(maxAgeMs ? { maxAge: maxAgeMs } : {}),
});

const setAuthCookie = (res, token) => {
  const maxAge = env.cookieExpireDays * 24 * 60 * 60 * 1000;
  res.cookie(AUTH_COOKIE, token, cookieOptions(maxAge));
};

const clearAuthCookie = (res) => {
  res.clearCookie(AUTH_COOKIE, cookieOptions());
};

module.exports = { AUTH_COOKIE, setAuthCookie, clearAuthCookie };
