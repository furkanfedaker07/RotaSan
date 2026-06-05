import express, { Express } from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';
import { config } from './config/env';
import routes from './routes/index.routes';
import { errorHandler } from './middleware/error.middleware';

/**
 * Creates and configures the Express application
 * @returns {Express} Configured Express app instance
 */
export const createApp = (): Express => {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Swagger configuration
  const swaggerOptions = {
    definition: {
      openapi: '3.0.0',
      info: {
        title: 'Auto Repair Workshop Management API',
        version: '1.0.0',
        description: 'API documentation for Auto Repair Workshop Management System',
      },
      servers: [
        {
          url: `http://localhost:${config.port}`,
          description: 'Development server',
        },
      ],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
          },
        },
      },
    },
    apis: ['./api/routes/*.ts', './api/controllers/*.ts'],
  };

  const swaggerSpec = swaggerJsdoc(swaggerOptions);
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

  // Root path - informational message
  app.get('/', (req, res) => {
    res.json({
      message: 'Auto Repair Workshop Management API',
      version: '1.0.0',
      endpoints: {
        api: '/api',
        documentation: '/api-docs',
        health: '/health',
      },
      note: 'This is the backend API server. Frontend is available at http://localhost:3000',
    });
  });

  // Health check endpoint
  app.get('/health', (req, res) => {
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: config.nodeEnv || 'development',
    });
  });

  // API Routes
  app.use('/api', routes);

  // Error handling middleware (must be last)
  app.use(errorHandler);

  return app;
};

