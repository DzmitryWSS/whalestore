export declare const trustedProxyHops: (env?: NodeJS.ProcessEnv) => number;
export declare const resetClientIpWarning: () => void;
export declare const clientIp: (req: any, hops?: number) => string;
