import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { PrismaClient } from '@prisma/client';
import pino from 'pino';
import dotenv from 'dotenv';

// Import routes
import authRoutes from './routes/auth';
// import userRoutes from './routes/users';
// import organizationRoutes from './routes/organizations';
import assetRoutes from './routes/assets';
import discoveryRoutes from './routes/discovery';
import policyRoutes from './routes/policies';
import intuneRoutes from './routes/intune';
// import secretRoutes from './routes/secrets';
// import scriptRoutes from './routes/scripts';
// import complianceRoutes from './routes/compliance';
// import alertRoutes from './routes/alerts';
// import requestRoutes from './routes/requests';
// import auditRoutes from './routes/audit';

// Import middleware
import { errorHandler } from './middleware/errorHandler';
import { notFoundHandler } from './middleware/notFoundHandler';
import { authenticateToken } from './middleware/auth';
import { auditMiddleware } from './middleware/audit';

// Import services
import { RedisService } from './services/redis';
import { AuditService } from './services/audit';

// Load environment variables
dotenv.config();

// Initialize logger
const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  transport: {
    target: 'pino-pretty',
    options: {
      colorize: true,
    },
  },
});

// Initialize Prisma
const prisma = new PrismaClient();

// Initialize Redis
const redisService = new RedisService();

// Initialize audit service
const auditService = new AuditService(prisma);

// Create Express app
const app = express();
const server = createServer(app);

// Initialize Socket.IO
const io = new SocketIOServer(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
  },
});

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

// CORS configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));

// Compression
app.use(compression());

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', limiter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// API routes
app.use('/api/auth', authRoutes);
// app.use('/api/users', authenticateToken, userRoutes);
// app.use('/api/organizations', authenticateToken, organizationRoutes);
app.use('/api/assets', authenticateToken, assetRoutes);
app.use('/api/discovery', authenticateToken, discoveryRoutes);
app.use('/api/policies', authenticateToken, policyRoutes);
app.use('/api/intune', authenticateToken, intuneRoutes);
// app.use('/api/secrets', authenticateToken, secretRoutes);
// app.use('/api/scripts', authenticateToken, scriptRoutes);
// app.use('/api/compliance', authenticateToken, complianceRoutes);
// app.use('/api/alerts', authenticateToken, alertRoutes);
// app.use('/api/requests', authenticateToken, requestRoutes);
// app.use('/api/audit', authenticateToken, auditRoutes);

// Socket.IO connection handling
io.on('connection', (socket) => {
  logger.info(`Client connected: ${socket.id}`);

  socket.on('join-organization', (organizationId: string) => {
    socket.join(`org:${organizationId}`);
    logger.info(`Client ${socket.id} joined organization ${organizationId}`);
  });

  socket.on('disconnect', () => {
    logger.info(`Client disconnected: ${socket.id}`);
  });
});

// Error handling middleware
app.use(notFoundHandler);
app.use(errorHandler);

// Graceful shutdown
const gracefulShutdown = async (signal: string) => {
  logger.info(`Received ${signal}. Starting graceful shutdown...`);
  
  server.close(async () => {
    logger.info('HTTP server closed');
    
    try {
      await prisma.$disconnect();
      logger.info('Database connection closed');
      
      await redisService.disconnect();
      logger.info('Redis connection closed');
      
      process.exit(0);
    } catch (error) {
      logger.error('Error during shutdown:', error);
      process.exit(1);
    }
  });
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Start server
const PORT = process.env.PORT || 4000;

server.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
  logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

// Export for testing
export { app, server, io, prisma, redisService, auditService };
