import { JwtService } from '@nestjs/jwt';

// Administrator (staff) tokens are told apart from site-user tokens in two ways, so a user token can never pass as an admin one:
//  1. they are signed with their own key, derived from the existing JWT_REFRESH_SECRET (or ADMIN_JWT_SECRET when it is set) —
//     site users get tokens signed with the plain JWT_REFRESH_SECRET, which does not verify here;
//  2. they carry kind: 'admin', checked after verification.
export const ADMIN_TOKEN_KIND = 'admin';
export const USER_TOKEN_KIND = 'user';

// read at call time and never defaulted: with no secret configured every admin token fails closed
export const adminSecret = (): string => {
  const base = process.env.ADMIN_JWT_SECRET || process.env.JWT_REFRESH_SECRET;
  if (!base) throw new Error('JWT secret is not configured');
  return `${base}-admin`;
};

// no expiresIn = a token that never expires; it is still checked against the admin row on every request (StaffGuard: must exist and be active)
export const signAdminToken = (jwt: JwtService, admin: { id: string; username: string; role: string }, expiresIn?: string) =>
  jwt.sign({ username: admin.username, sub: admin.id, role: admin.role, kind: ADMIN_TOKEN_KIND }, { secret: adminSecret(), ...(expiresIn ? { expiresIn } : {}) });

// throws when the token is not a valid, unexpired admin token
export const verifyAdminToken = async (jwt: JwtService, token: string): Promise<{ username: string; sub: string; role?: string }> => {
  const payload = await jwt.verifyAsync(token, { secret: adminSecret() });
  if (payload?.kind !== ADMIN_TOKEN_KIND || typeof payload?.username !== 'string' || !payload.username) {
    throw new Error('Not an admin token');
  }
  return payload;
};

// A site-user token must not be an admin one. Old admin tokens (signed with the shared key, carrying a role) are refused too.
export const isUserTokenPayload = (payload: any) =>
  !!payload && payload.role === undefined && (payload.kind === undefined || payload.kind === USER_TOKEN_KIND);
