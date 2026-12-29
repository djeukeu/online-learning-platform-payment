import swaggerJsdoc from 'swagger-jsdoc';
import path from 'node:path';

const swaggerOptions: swaggerJsdoc.Options = {
    definition: {
        openapi: '3.0.3',
        info: {
            title: 'Online Learning Platform Payment API',
            version: '1.0.0',
            description:
                'REST API for creating and retrieving payments in the online learning platform.',
        },
        servers: [{ url: '/' }],
        tags: [
            { name: 'Payments', description: 'Payment operations' },
            { name: 'Health', description: 'Service health operations' },
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
            schemas: {
                Payment: {
                    type: 'object',
                    properties: {
                        id: { type: 'string', format: 'uuid' },
                        ref: { type: 'string' },
                        user_id: { type: 'string' },
                        amount: { type: 'number', example: 49.99 },
                        status: {
                            type: 'string',
                            enum: ['PENDING', 'FAILED', 'SUCCESS'],
                        },
                        payment_method: {
                            type: 'string',
                            enum: ['CARD', 'PAYPAL'],
                        },
                        createdAt: {
                            type: 'string',
                            format: 'date-time',
                        },
                        updatedAt: {
                            type: 'string',
                            format: 'date-time',
                        },
                    },
                    required: [
                        'id',
                        'ref',
                        'user_id',
                        'amount',
                        'status',
                        'payment_method',
                        'createdAt',
                        'updatedAt',
                    ],
                },
                CreatePaymentRequest: {
                    type: 'object',
                    required: ['amount', 'payment_method', 'course_id'],
                    properties: {
                        amount: {
                            type: 'string',
                            description: 'Decimal payment amount',
                            example: '49.99',
                        },
                        payment_method: {
                            type: 'string',
                            enum: ['paypal', 'card'],
                        },
                        course_id: { type: 'string' },
                    },
                },
                PaymentListResponse: {
                    type: 'object',
                    properties: {
                        payments: {
                            type: 'array',
                            items: { $ref: '#/components/schemas/Payment' },
                        },
                    },
                },
                PaymentResponse: {
                    type: 'object',
                    properties: {
                        payment: {
                            nullable: true,
                            allOf: [{ $ref: '#/components/schemas/Payment' }],
                        },
                    },
                },
                ApiError: {
                    type: 'object',
                    properties: {
                        errcode: { type: 'string' },
                        message: {},
                    },
                },
                HealthResponse: {
                    type: 'object',
                    properties: {
                        uptime: { type: 'number' },
                        message: { type: 'string' },
                        timestamp: { type: 'integer', format: 'int64' },
                        db: { type: 'boolean' },
                    },
                },
            },
        },
        security: [{ bearerAuth: [] }],
    },
    // Swagger-jsdoc reads these inline @openapi blocks from route source files.
    apis: [
        path.join(__dirname, '../routes/*.js'),
        path.join(__dirname, '../routes/*.ts'),
    ],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

export default swaggerSpec;
