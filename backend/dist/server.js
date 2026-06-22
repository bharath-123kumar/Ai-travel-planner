"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const express_mongo_sanitize_1 = __importDefault(require("express-mongo-sanitize"));
const xss_1 = __importDefault(require("xss"));
const dotenv_1 = __importDefault(require("dotenv"));
const db_1 = require("./config/db");
const errorHandler_1 = require("./middleware/errorHandler");
const authRoutes_1 = __importDefault(require("./routes/authRoutes"));
const tripRoutes_1 = __importDefault(require("./routes/tripRoutes"));
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 5000;
// Allowed origins: Vercel frontend URL (set via env) + localhost for dev
const allowedOrigins = new Set([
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
(0, db_1.connectDB)();
// Security Middlewares
app.use((0, helmet_1.default)());
app.use((0, cors_1.default)({
    origin: (origin, callback) => {
        // Allow requests with no origin (mobile apps, curl, Render health checks)
        if (!origin)
            return callback(null, true);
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
const limiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: { message: 'Too many requests from this IP, please try again after 15 minutes' }
});
app.use('/api', limiter);
// Request Parsing
app.use(express_1.default.json({ limit: '10kb' }));
// MongoDB injection protection
app.use((0, express_mongo_sanitize_1.default)());
// Custom XSS Protection Middleware (skip for auth routes — passwords must not be sanitized)
const xssClean = (req, res, next) => {
    // Skip XSS cleaning for auth endpoints — passwords contain arbitrary chars that must not be encoded
    if (req.originalUrl.startsWith('/api/auth')) {
        return next();
    }
    const sanitize = (obj) => {
        if (typeof obj === 'string') {
            return (0, xss_1.default)(obj);
        }
        if (Array.isArray(obj)) {
            return obj.map(sanitize);
        }
        if (obj !== null && typeof obj === 'object') {
            const cleaned = {};
            for (const key in obj) {
                cleaned[key] = sanitize(obj[key]);
            }
            return cleaned;
        }
        return obj;
    };
    if (req.body)
        req.body = sanitize(req.body);
    if (req.query)
        req.query = sanitize(req.query);
    if (req.params)
        req.params = sanitize(req.params);
    next();
};
app.use(xssClean);
// Routes
app.use('/api/auth', authRoutes_1.default);
app.use('/api/trips', tripRoutes_1.default);
// Health check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK', message: 'Travel Planner backend is healthy' });
});
// Root welcome route
app.get('/', (req, res) => {
    res.status(200).send('Welcome to the Vagabond AI Travel Planner API. The backend is running perfectly! Access the app via the frontend at http://localhost:3000');
});
// Global Error Handler
app.use(errorHandler_1.errorHandler);
// Start Server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
