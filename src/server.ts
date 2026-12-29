import { createServer } from 'http';
import swaggerUi from 'swagger-ui-express';

import config from 'src/config';
import { app } from 'src/services/express';
import log from 'src/logger';
import { Prisma } from 'src/services/prisma';
import authorizeRequest from './middleware/authorizeRequest';
import paymentRouter from './routes/payment';
import { databaseHealthcheck, serverHealth } from './routes/healthcheck';
import errorHandler from './middleware/errorHandler';
import swaggerSpec from './docs/swagger';

const server = async () => {
    const httpServer = createServer(app);

    await Prisma.start();

    app.get('/health', serverHealth);
    app.get('/db-health', databaseHealthcheck);

    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
    app.get('/api/payment/api-docs.json', (_req, res) => res.json(swaggerSpec));

    app.use('/api/payment', authorizeRequest, paymentRouter);
    app.use(errorHandler);

    await new Promise<void>((resolve, reject) => {
        httpServer.once('error', reject);
        httpServer.listen({ port: config.port }, resolve);
    });

    log.info({ port: config.port }, 'HTTP server listening');

    let shuttingDown = false;
    const shutdown = async (signal: string) => {
        if (shuttingDown) return;
        shuttingDown = true;
        log.info({ signal }, 'Server shutdown started');

        await new Promise<void>((resolve) => {
            httpServer.close(() => resolve());
        });
        try {
            await Prisma.stop();
        } catch (err) {
            log.fatal({ err }, 'Database shutdown failed');
            process.exitCode = 1;
        }
        log.info({ signal }, 'Server shutdown completed');
        process.exit(process.exitCode ?? 0);
    };

    process.once('SIGTERM', () => void shutdown('SIGTERM'));
    process.once('SIGINT', () => void shutdown('SIGINT'));
};

server().catch((err: unknown) => {
    log.fatal({ err }, 'Server startup failed');
    process.exitCode = 1;
});
