import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoSanitize from 'express-mongo-sanitize';
import xss from 'xss';
import dotenv from 'dotenv';
import { connectDB } from './config/db';
import { errorHandler } from './middleware/errorHandler';
import authRoutes from './routes/authRoutes';
import tripRoutes from './routes/tripRoutes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Allowed origins: Vercel frontend URL (set via env) + localhost for dev
const allowedOrigins = new Set<string>([
  'http://localhost:3000',
  'http://10.67.206.182:3000'
]);

if (process.env.FRONTEND_URL) {
  process.env.FRONTEND_URL.split(/[\s,]+/)
    .map(url => url.trim().replace(/\/$/, ''))
    .filter(Boolean)
    .forEach(url => allowedOrigins.add(url));
}

// Connect to Database
connectDB();

// Security Middlewares
app.use(helmet());
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, curl, Render health checks)
    if (!origin) return callback(null, true);
    
    const normalizedOrigin = origin.trim().replace(/\/$/, '');
    
    // Check if origin matches allowed origins or is a vercel subdomain
    if (allowedOrigins.has(normalizedOrigin) || /^https:\/\/.*\.vercel\.app$/.test(normalizedOrigin)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS: Origin ${origin} not allowed`));
  },
  credentials: true,
}));

// Rate Limiting (limit each IP to 100 requests per 15 minutes)
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { message: 'Too many requests from this IP, please try again after 15 minutes' }
});
app.use('/api', limiter);

// Request Parsing
app.use(express.json({ limit: '10kb' }));

// MongoDB injection protection
app.use(mongoSanitize());

// Custom XSS Protection Middleware (skip for auth routes — passwords must not be sanitized)
const xssClean = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  // Skip XSS cleaning for auth endpoints — passwords contain arbitrary chars that must not be encoded
  if (req.originalUrl.startsWith('/api/auth')) {
    return next();
  }

  const sanitize = (obj: any): any => {
    if (typeof obj === 'string') {
      return xss(obj);
    }
    if (Array.isArray(obj)) {
      return obj.map(sanitize);
    }
    if (obj !== null && typeof obj === 'object') {
      const cleaned: any = {};
      for (const key in obj) {
        cleaned[key] = sanitize(obj[key]);
      }
      return cleaned;
    }
    return obj;
  };

  if (req.body) req.body = sanitize(req.body);
  if (req.query) req.query = sanitize(req.query);
  if (req.params) req.params = sanitize(req.params);
  next();
};
app.use(xssClean);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/trips', tripRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Travel Planner backend is healthy' });
});

// Root welcome route
app.get('/', (req, res) => {
  res.status(200).send('Welcome to the Vagabond AI Travel Planner API. The backend is running perfectly! Access the app via the frontend at http://localhost:3000');
});

// Global Error Handler
app.use(errorHandler);

// Start Server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
