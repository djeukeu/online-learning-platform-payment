import { Response, Request } from 'express';

import { Prisma } from 'src/services/prisma';
import log from 'src/logger';

export const serverHealth = async (_req: Request, res: Response) => {
    res.status(200).json({
        uptime: process.uptime(),
        message: 'OK',
        timestamp: Date.now(),
    });
};

export const databaseHealthcheck = async (_req: Request, res: Response) => {
    try {
        await Prisma.health();
        res.status(200).json({
            uptime: process.uptime(),
            message: 'OK',
            timestamp: Date.now(),
            db: true,
        });
    } catch (error: unknown) {
        log.error({ err: error }, 'Database health check failed');
        res.status(503).json({
            uptime: process.uptime(),
            message: 'Database unavailable',
            timestamp: Date.now(),
            db: false,
        });
    }
};
