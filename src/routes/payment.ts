import { Router } from 'express';

import {
    getAllPaymentController,
    getPaymentController,
    postPaymentController,
} from 'src/controller/payment';
import { getPaymentSchema, postPaymentSchema } from 'src/schema/payment';

const paymentRouter = Router();

/**
 * @openapi
 * /api/payment:
 *   get:
 *     tags:
 *       - Payments
 *     summary: Get all payments
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Payment list
 *       401:
 *         description: Unauthorized
 */
paymentRouter.get('/', getAllPaymentController);

/**
 * @openapi
 * /api/payment/{id}:
 *   get:
 *     tags:
 *       - Payments
 *     summary: Get a payment by ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Payment details
 *       400:
 *         description: Invalid payment ID
 *       401:
 *         description: Unauthorized
 */
paymentRouter.get('/:id', getPaymentSchema, getPaymentController);

/**
 * @openapi
 * /api/payment:
 *   post:
 *     tags:
 *       - Payments
 *     summary: Create a payment
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreatePaymentRequest'
 *     responses:
 *       200:
 *         description: Payment created
 *       400:
 *         description: Invalid request
 *       401:
 *         description: Unauthorized
 */
paymentRouter.post('/', postPaymentSchema, postPaymentController);

export default paymentRouter;
