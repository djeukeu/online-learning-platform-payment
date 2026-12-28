import { ErrorRequestHandler } from 'express';

const errorHandler: ErrorRequestHandler = (err, req, res, next) => {
    void next;
    req.log.error(
        {
            err,
            requestId: req.id,
        },
        'Unhandled request error'
    );

    res.status(500).json({
        errcode: 'INTERNAL_SERVER_ERROR',
        message: 'an unexpected error occurred',
    });
};

export default errorHandler;
