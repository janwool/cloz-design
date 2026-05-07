import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import path from 'path';
import { connectDatabase, ensureDefaultAdmin } from './config/database';
import { errorHandler } from './middleware/errorHandler';
import { requestLogger } from './middleware/requestLogger';

import authRoutes from './routes/auth';
import userRoutes from './routes/user';
import templateRoutes from './routes/template';
import categoryRoutes from './routes/category';
import projectRoutes from './routes/project';
import modelProjectRoutes from './routes/modelProject';
import materialRoutes from './routes/material';
import exportRoutes from './routes/export';
import subscriptionRoutes from './routes/subscription';
import analyticsRoutes from './routes/analytics';
import uploadRoutes from './routes/upload';
import tryOnRoutes from './routes/tryOn';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;
app.set('trust proxy', 1);

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  message: 'Too many requests from this IP, please try again later.'
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: 'Too many login attempts. Please try again later.'
});

app.use(helmet());
const envOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:3002',
  process.env.FRONTEND_URL,
  ...envOrigins
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));
app.use(compression() as unknown as express.RequestHandler);
app.use(morgan('dev'));
app.use('/api', apiLimiter as unknown as express.RequestHandler);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use((req: Request, res: Response, next: NextFunction) => requestLogger(req, res, next));

app.use('/api/auth/login', authLimiter as unknown as express.RequestHandler);
app.use('/api/auth/register', authLimiter as unknown as express.RequestHandler);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/templates', templateRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/model-projects', modelProjectRoutes);
app.use('/api/materials', materialRoutes);
app.use('/api/exports', exportRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/try-on', tryOnRoutes);

const uploadDir = process.env.UPLOAD_DIR || process.env.UPLOAD_PATH || path.join(process.cwd(), 'uploads');
app.use('/uploads', express.static(uploadDir));

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use((err: any, req: Request, res: Response, next: NextFunction) => errorHandler(err, req, res, next));

const startServer = async () => {
  try {
    await connectDatabase();
    await ensureDefaultAdmin();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
