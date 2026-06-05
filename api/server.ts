import { createApp } from './app';
import { config } from './config/env';

/**
 * Starts the Express server
 */
const startServer = () => {
  const app = createApp();
const PORT = config.port;

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📚 API Documentation: http://localhost:${PORT}/api-docs`);
    console.log(`💚 Health Check: http://localhost:${PORT}/health`);
    console.log(`🌍 Environment: ${config.nodeEnv}`);
});
};

// Start the server
startServer();
