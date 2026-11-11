export declare const allowedOrigins: (env?: NodeJS.ProcessEnv) => Set<string>;
export declare const corsOrigin: (allowed?: Set<string>) => (origin: string | undefined, cb: (err: Error | null, ok?: boolean) => void) => void;
