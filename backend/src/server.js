import Fastify from 'fastify';
import cors from '@fastify/cors';
import jwt from '@fastify/jwt';
import multipart from '@fastify/multipart';
import dotenv from 'dotenv';

// Load environment variables
if (process.env.NODE_ENV !== 'production') {
  dotenv.config();
}


// Import routes
import authRoutes from './routes/auth.js';
import jobsRoutes from './routes/jobs.js';
import resumeRoutes from './routes/resume.js';
import applicationsRoutes from './routes/applications.js';
import assistantRoutes from './routes/assistant.js';

const fastify = Fastify({
  logger: true
});

// Register plugins
await fastify.register(cors, {
  origin: true, // allow all origins
  credentials: true
});


await fastify.register(jwt, {
  secret: process.env.JWT_SECRET || 'default-secret-change-in-production'
});

await fastify.register(multipart, {
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB max
  }
});

// Auth decorator
fastify.decorate('authenticate', async function (request, reply) {
  try {
    await request.jwtVerify();
  } catch (err) {
    reply.status(401).send({ error: 'Unauthorized' });
  }
});

// Register routes
fastify.register(authRoutes, { prefix: '/api/auth' });
fastify.register(jobsRoutes, { prefix: '/api/jobs' });
fastify.register(resumeRoutes, { prefix: '/api/resume' });
fastify.register(applicationsRoutes, { prefix: '/api/applications' });
fastify.register(assistantRoutes, { prefix: '/api/assistant' });

// Health check
fastify.get('/api/health', async () => {
  return {
    status: 'ok',
    mode: process.env.OPENAI_API_KEY ? 'production' : 'mock',
    timestamp: new Date().toISOString()
  };
});

// Start server
const start = async () => {
  try {
    const port = process.env.PORT || 3001;
    await fastify.listen({ port, host: '0.0.0.0' });
    console.log(`🚀 Server running on port ${port}`);
    console.log(`📦 Mode: ${process.env.OPENAI_API_KEY ? 'Production (AI enabled)' : 'Mock (using sample data)'}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
