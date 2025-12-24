// ^ Sync cookiesDays with TOKEN_TIME in .env to avoid auth mismatches
export const dayMs = 1000 * 60 * 60 * 24;
export const cookiesDays = 2;

//* key for decorator metadata
export const fileCleanerKey = 'fileCleaner';

//* keys that are not used in like queries
export const keyWithoutLike = ['createdAt', 'updatedAt', 'slug'];

// ^ control compatibility of token name with backend
export const tokenCookieName = 'galleryJWT';

//* winston logger configuration for routing logs to specific files based on tags
export const winstonLoggerTuner: {
    filename: string;
    level: string;
    logName: string;
    tagTrigger?: string;
    useMeta?: boolean;
}[] = [
        {
            filename: 'app',
            level: 'info',
            logName: 'Nest',
            useMeta: true,
        },
        {
            filename: 'success',
            level: 'info',
            logName: 'Interceptor',
            tagTrigger: 'Success',
            useMeta: false,
        },
        {
            filename: 'error',
            level: 'error',
            logName: 'Error',
            tagTrigger: 'Error',
            useMeta: true,
        },
        {
            filename: 'warn',
            level: 'warn',
            logName: 'Warn',
            tagTrigger: 'Warn',
            useMeta: true,
        },
        {
            filename: 'db-error',
            level: 'error',
            logName: 'DB-Error',
            tagTrigger: 'DB-Error',
            useMeta: false,
        },
        {
            filename: 'rate-limit',
            level: 'warn',
            logName: 'Rate Limit',
            tagTrigger: 'Rate-Limit',
            useMeta: false,
        },
        {
            filename: 'files',
            level: 'info', //error and warn includes
            logName: 'Files',
            tagTrigger: 'Files',
            useMeta: false,
        },
        {
            filename: 'auth-error',
            level: 'warn',
            logName: 'Auth-Error',
            tagTrigger: 'Auth-Error',
            useMeta: true,
        },
        {
            filename: 'shop',
            level: 'info',
            logName: 'Shop',
            tagTrigger: 'Shop',
            useMeta: false,
        }
    ];
// ======================== Winston Logger Constants End ========================