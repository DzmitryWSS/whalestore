export const API_PREFIX = 'api';

export const DEFAULT_PASSWORD = process.env.DEFAULT_PASSWORD;
export const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;

export const TokenExpirationTimes = {
    access: '5m',
    refresh: '24h',
};

export const PORT = process.env.PORT || 3001;

export const PaginationLimit = {
    min: 10,
    max: 60,
};