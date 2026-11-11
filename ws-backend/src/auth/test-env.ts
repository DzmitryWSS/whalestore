// Import this first in a spec: config/const.ts reads JWT_REFRESH_SECRET when it is loaded. Test-only value, not a real secret.
process.env.JWT_REFRESH_SECRET = 'test-shared-secret-not-real';
