"use strict";
// ─────────────────────────────────────────────────────────────────────────────
// FILE: src/swagger/config.ts
//
// WHY THIS FILE EXISTS:
// Swagger generates an interactive documentation page at /docs.
// Anyone — a frontend developer, a teammate, a client — can open that page
// and see every endpoint, what it expects, and what it returns.
// They can even send real requests directly from the page.
//
// This is not where you build your API. Your API is in Express.
// Swagger is just the menu that describes what your API does.
// ─────────────────────────────────────────────────────────────────────────────
Object.defineProperty(exports, "__esModule", { value: true });
exports.swaggerDocument = void 0;
exports.swaggerDocument = {
    openapi: '3.0.0',
    info: {
        title: 'Todo REST API',
        version: '1.0.0',
        description: 'A Personal Todo REST API built with Express.js and TypeScript. ' +
            'Supports filtering, searching, sorting, and pagination.',
    },
    servers: [
        {
            url: 'http://localhost:3000',
            description: 'Local development server',
        },
    ],
    // ── Reusable components ─────────────────────────────────────────────────────
    // Instead of repeating the same schema everywhere, we define them once here
    // and reference them with $ref: '#/components/schemas/Todo'
    components: {
        schemas: {
            // The full Todo object returned by the API
            Todo: {
                type: 'object',
                properties: {
                    id: { type: 'string', example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' },
                    title: { type: 'string', example: 'Buy groceries' },
                    description: { type: 'string', example: 'Milk, eggs, bread', nullable: true },
                    completed: { type: 'boolean', example: false },
                    createdAt: { type: 'string', format: 'date-time', example: '2024-01-01T10:00:00.000Z' },
                },
            },
            // What the client sends to create a todo
            CreateTodoBody: {
                type: 'object',
                required: ['title'],
                properties: {
                    title: { type: 'string', minLength: 3, example: 'Buy groceries' },
                    description: { type: 'string', example: 'Milk, eggs, bread' },
                    completed: { type: 'boolean', example: false },
                },
            },
            // What the client sends to update a todo (all fields optional)
            UpdateTodoBody: {
                type: 'object',
                properties: {
                    title: { type: 'string', minLength: 3, example: 'Buy groceries and cook dinner' },
                    description: { type: 'string', example: 'Updated description' },
                    completed: { type: 'boolean', example: true },
                },
            },
            // Consistent success response with a single todo
            TodoResponse: {
                type: 'object',
                properties: {
                    success: { type: 'boolean', example: true },
                    data: { $ref: '#/components/schemas/Todo' },
                },
            },
            // Paginated response with multiple todos
            TodoListResponse: {
                type: 'object',
                properties: {
                    success: { type: 'boolean', example: true },
                    data: {
                        type: 'array',
                        items: { $ref: '#/components/schemas/Todo' },
                    },
                    pagination: {
                        type: 'object',
                        properties: {
                            page: { type: 'number', example: 1 },
                            limit: { type: 'number', example: 10 },
                            total: { type: 'number', example: 3 },
                        },
                    },
                },
            },
            // Consistent error response shape
            ErrorResponse: {
                type: 'object',
                properties: {
                    success: { type: 'boolean', example: false },
                    message: { type: 'string', example: 'Todo not found' },
                },
            },
            // Validation error response
            ValidationErrorResponse: {
                type: 'object',
                properties: {
                    success: { type: 'boolean', example: false },
                    message: { type: 'string', example: 'Validation failed' },
                    details: {
                        type: 'array',
                        items: {
                            type: 'object',
                            properties: {
                                field: { type: 'string', example: 'title' },
                                message: { type: 'string', example: 'Title must be at least 3 characters' },
                            },
                        },
                    },
                },
            },
        },
    },
    // ── Paths (Endpoints) ───────────────────────────────────────────────────────
    paths: {
        '/api/v1/todos': {
            // GET /api/v1/todos
            get: {
                summary: 'Get all todos',
                description: 'Returns all todos. Supports filtering by completion status, ' +
                    'searching by title, sorting by creation date, and pagination.',
                tags: ['Todos'],
                parameters: [
                    {
                        name: 'completed',
                        in: 'query',
                        description: 'Filter by completion status',
                        schema: { type: 'string', enum: ['true', 'false'] },
                        example: 'true',
                    },
                    {
                        name: 'search',
                        in: 'query',
                        description: 'Search todos by title (case-insensitive)',
                        schema: { type: 'string' },
                        example: 'shopping',
                    },
                    {
                        name: 'sort',
                        in: 'query',
                        description: 'Sort by creation date',
                        schema: { type: 'string', enum: ['asc', 'desc'], default: 'desc' },
                    },
                    {
                        name: 'page',
                        in: 'query',
                        description: 'Page number (default: 1)',
                        schema: { type: 'integer', default: 1 },
                    },
                    {
                        name: 'limit',
                        in: 'query',
                        description: 'Number of results per page (default: 10)',
                        schema: { type: 'integer', default: 10 },
                    },
                ],
                responses: {
                    '200': {
                        description: 'List of todos with pagination metadata',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/TodoListResponse' },
                            },
                        },
                    },
                },
            },
            // POST /api/v1/todos
            post: {
                summary: 'Create a new todo',
                tags: ['Todos'],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/CreateTodoBody' },
                            example: {
                                title: 'Buy groceries',
                                description: 'Milk, eggs, bread',
                                completed: false,
                            },
                        },
                    },
                },
                responses: {
                    '201': {
                        description: 'Todo created successfully',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/TodoResponse' },
                            },
                        },
                    },
                    '422': {
                        description: 'Validation failed',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ValidationErrorResponse' },
                            },
                        },
                    },
                },
            },
        },
        '/api/v1/todos/{id}': {
            // GET /api/v1/todos/:id
            get: {
                summary: 'Get a single todo by ID',
                tags: ['Todos'],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        description: 'The todo ID',
                        schema: { type: 'string' },
                    },
                ],
                responses: {
                    '200': {
                        description: 'The todo',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/TodoResponse' },
                            },
                        },
                    },
                    '404': {
                        description: 'Todo not found',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ErrorResponse' },
                            },
                        },
                    },
                },
            },
            // PATCH /api/v1/todos/:id
            patch: {
                summary: 'Update a todo',
                tags: ['Todos'],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        description: 'The todo ID',
                        schema: { type: 'string' },
                    },
                ],
                requestBody: {
                    required: true,
                    content: {
                        'application/json': {
                            schema: { $ref: '#/components/schemas/UpdateTodoBody' },
                            example: { completed: true },
                        },
                    },
                },
                responses: {
                    '200': {
                        description: 'Updated todo',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/TodoResponse' },
                            },
                        },
                    },
                    '404': {
                        description: 'Todo not found',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ErrorResponse' },
                            },
                        },
                    },
                    '422': {
                        description: 'Validation failed',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ValidationErrorResponse' },
                            },
                        },
                    },
                },
            },
            // DELETE /api/v1/todos/:id
            delete: {
                summary: 'Delete a todo',
                tags: ['Todos'],
                parameters: [
                    {
                        name: 'id',
                        in: 'path',
                        required: true,
                        description: 'The todo ID',
                        schema: { type: 'string' },
                    },
                ],
                responses: {
                    '204': { description: 'Todo deleted successfully — no content returned' },
                    '404': {
                        description: 'Todo not found',
                        content: {
                            'application/json': {
                                schema: { $ref: '#/components/schemas/ErrorResponse' },
                            },
                        },
                    },
                },
            },
        },
    },
};
