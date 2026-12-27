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
        paths: {
            '/health': {
                get: {
                    tags: ['Health'],
                    summary: 'Check server health',
                    security: [],
                    responses: {
                        '200': {
                            description: 'Server is healthy',
                            content: {
                                'application/json': {
                                    schema: {
                                        $ref: '#/components/schemas/HealthResponse',
                                    },
                                },
                            },
                        },
                    },
                },
            },
            '/db-health': {
                get: {
                    tags: ['Health'],
                    summary: 'Check database health',
                    security: [],
                    responses: {
                        '200': {
                            description: 'Database is healthy',
                            content: {
                                'application/json': {
                                    schema: {
                                        $ref: '#/components/schemas/HealthResponse',
                                    },
                                },
                            },
                        },
                        '503': {
                            description: 'Database is unavailable',
                            content: {
                                'application/json': {
                                    schema: {
                                        $ref: '#/components/schemas/HealthResponse',
                                    },
                                },
                            },
                        },
                    },
                },
            },
            '/api/payment': {
                get: {
                    tags: ['Payments'],
                    summary: 'Get all payments',
                    responses: {
                        '200': {
                            description: 'Payment list',
                            content: {
                                'application/json': {
                                    schema: {
                                        $ref: '#/components/schemas/PaymentListResponse',
                                    },
                                },
                            },
                        },
                        '401': {
                            description: 'Unauthorized',
                            content: {
                                'application/json': {
                                    schema: {
                                        $ref: '#/components/schemas/ApiError',
                                    },
                                },
                            },
                        },
                    },
                },
                post: {
                    tags: ['Payments'],
                    summary: 'Create a payment',
                    requestBody: {
                        required: true,
                        content: {
                            'application/json': {
                                schema: {
                                    $ref: '#/components/schemas/CreatePaymentRequest',
                                },
                            },
                        },
                    },
                    responses: {
                        '200': {
                            description: 'Payment created',
                            content: {
                                'application/json': {
                                    schema: {
                                        $ref: '#/components/schemas/PaymentResponse',
                                    },
                                },
                            },
                        },
                        '400': {
                            description: 'Invalid request',
                            content: {
                                'application/json': {
                                    schema: {
                                        $ref: '#/components/schemas/ApiError',
                                    },
                                },
                            },
                        },
                        '401': {
                            description: 'Unauthorized',
                            content: {
                                'application/json': {
                                    schema: {
                                        $ref: '#/components/schemas/ApiError',
                                    },
                                },
                            },
                        },
                    },
                },
            },
            '/api/payment/{id}': {
                get: {
                    tags: ['Payments'],
                    summary: 'Get a payment by ID',
                    parameters: [
                        {
                            name: 'id',
                            in: 'path',
                            required: true,
                            schema: { type: 'string' },
                        },
                    ],
                    responses: {
                        '200': {
                            description: 'Payment details',
                            content: {
                                'application/json': {
                                    schema: {
                                        $ref: '#/components/schemas/PaymentResponse',
                                    },
                                },
                            },
                        },
                        '400': {
                            description: 'Invalid payment ID',
                        },
                        '401': {
                            description: 'Unauthorized',
                        },
                    },
                },
            },
        },
    },
    // Swagger-jsdoc reads these inline @openapi blocks from route source files.
    apis: [
        path.join(__dirname, '../routes/*.js'),
        path.join(__dirname, '../routes/*.ts'),
    ],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

export default swaggerSpec;
