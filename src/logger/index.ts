import pino from 'pino';

import config from 'src/config';

const isDevelopment = config.env === 'development';

const log = pino({
    level: config.log_level,

    base: {
        service: config.app_name,
        environment: config.env,
    },

    timestamp: pino.stdTimeFunctions.isoTime,

    redact: {
        paths: [
            'password',
            'req.body.password',
            'req.body.token',
            'req.body.accessToken',
            'req.body.refreshToken',
            '*.password',
            'token',
            '*.token',
            'accessToken',
            '*.accessToken',
            'refreshToken',
            '*.refreshToken',
            'apiKey',
            '*.apiKey',
            'req.headers.authorization',
            'req.headers.cookie',
            'req.headers["x-api-key"]',
            'res.headers["set-cookie"]',
        ],
        censor: '[REDACTED]',
    },

    ...(isDevelopment && {
        transport: {
            target: 'pino-pretty',
            options: {
                colorize: true,
                translateTime: 'SYS:standard',
                ignore: 'pid,hostname',
            },
        },
    }),
});

export default log;
