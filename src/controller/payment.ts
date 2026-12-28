import { Payment } from '@prisma/client';
import { NextFunction, Response, Request } from 'express';
import { validationResult } from 'express-validator';

import { BAD_REQUEST } from 'src/constants';
import { IAuthRequest } from 'src/interface/request';
import {
    createPayment,
    readAllPayment,
    readPaymentById,
} from 'src/model/payment';
import { paymentReference } from 'src/utils';

export const getAllPaymentController = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    try {
        req.log.info(
            { requestId: req.id, event: 'payment.list_requested' },
            'Payment list requested'
        );
        const payments = await readAllPayment();
        req.log.info(
            {
                requestId: req.id,
                event: 'payment.list_completed',
                count: payments.length,
            },
            'Payment list retrieved'
        );
        res.status(200).json({ payments });
    } catch (err) {
        req.log.error(
            { err, requestId: req.id, event: 'payment.list_failed' },
            'Failed to retrieve payment list'
        );
        next(err);
    }
};

export const getPaymentController = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const result = validationResult(req);
    if (!result.isEmpty()) {
        req.log.warn(
            {
                requestId: req.id,
                event: 'payment.validation_failed',
                errors: result.array(),
            },
            'Invalid payment lookup request'
        );
        res.status(400).json({ errcode: BAD_REQUEST, message: result.array() });
        return;
    }

    try {
        const id = req.params['id'] as string;
        req.log.info(
            {
                requestId: req.id,
                event: 'payment.read_requested',
                paymentId: id,
            },
            'Payment requested'
        );
        const payment = await readPaymentById(id);
        if (!payment) {
            req.log.warn(
                {
                    requestId: req.id,
                    event: 'payment.not_found',
                    paymentId: id,
                },
                'Payment not found'
            );
        } else {
            req.log.info(
                {
                    requestId: req.id,
                    event: 'payment.read_completed',
                    paymentId: payment.id,
                    status: payment.status,
                },
                'Payment retrieved'
            );
        }
        res.status(200).json({ payment });
    } catch (err) {
        req.log.error(
            {
                err,
                requestId: req.id,
                event: 'payment.read_failed',
                paymentId: req.params['id'],
            },
            'Failed to retrieve payment'
        );
        next(err);
    }
};

export const postPaymentController = async (
    req: IAuthRequest,
    res: Response,
    next: NextFunction
) => {
    const result = validationResult(req);
    if (!result.isEmpty()) {
        req.log.warn(
            {
                requestId: req.id,
                event: 'payment.validation_failed',
                userId: req.user?.id,
                errors: result.array(),
            },
            'Invalid payment creation request'
        );
        res.status(400).json({ errcode: BAD_REQUEST, message: result.array() });
        return;
    }

    try {
        const newPayment: Partial<Payment> = {
            ref: paymentReference(),
            user_id: req.user?.id,
            amount: req.body.amount,
            payment_method: req.body.payment_method.toUpperCase(),
        };

        req.log.info(
            {
                requestId: req.id,
                event: 'payment.creation_requested',
                userId: req.user?.id,
                paymentRef: newPayment.ref,
                paymentMethod: newPayment.payment_method,
            },
            'Payment creation requested'
        );

        const payment = await createPayment(newPayment as Payment);

        req.log.info(
            {
                requestId: req.id,
                event: 'payment.creation_completed',
                paymentId: payment.id,
                paymentRef: payment.ref,
                userId: payment.user_id,
                status: payment.status,
            },
            'Payment created'
        );
        res.status(200).json({ payment });
    } catch (err) {
        req.log.error(
            {
                err,
                requestId: req.id,
                event: 'payment.creation_failed',
                userId: req.user?.id,
            },
            'Failed to create payment'
        );
        next(err);
    }
};
