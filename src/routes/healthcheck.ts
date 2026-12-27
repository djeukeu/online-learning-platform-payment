import { Response, Request } from 'express';

import { Prisma } from 'src/services/prisma';
import log from 'src/logger';

/**
 * @openapi
 * /health:
 *   get:
 *     tags:
 *       - Health
 *     summary: Check server health
 *     security: []
 *     responses:
 *       200:
 *         description: Server is healthy
 */
export const serverHealth = async (_req: Request, res: Response) => {
    res.status(200).json({
        uptime: process.uptime(),
        message: 'OK',
        timestamp: Date.now(),
    });
};

/**
 * @openapi
 * /db-health:
 *   get:
 *     tags:
 *       - Health
 *     summary: Check database health
 *     security: []
 *     responses:
 *       200:
 *         description: Database is healthy
 *       503:
 *         description: Database is unavailable
 */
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
