import express from 'express';
import cors from 'cors';
import { pinoHttp } from 'pino-http';
import { randomUUID } from 'node:crypto';

import log from 'src/logger';

export const app = express();

app.use(
    pinoHttp({
        logger: log,
        serializers: {
            req: (req) => ({
                method: req.method,
                url: req.url?.split('?')[0],
            }),
        },
        genReqId: (_req, res) => {
            const id = randomUUID();
            res.setHeader('x-request-id', id);
            return id;
        },
        customLogLevel: (_req, res, err) => {
            if (err || res.statusCode >= 500) return 'error';
            if (res.statusCode >= 400) return 'warn';
            return 'info';
        },
        autoLogging: {
            ignore: (req) => {
                const path = req.url?.split('?')[0];
                return path === '/health' || path === '/db-health';
            },
        },
    })
);

app.use(cors());
app.use(express.json());
