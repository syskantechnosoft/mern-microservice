require('dotenv').config();
const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const { RateLimiterRedis } = require('rate-limiter-flexible');
const redis = require('redis');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const jwt = require('jsonwebtoken');

const app = express();

// Security and Logging
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));

// Redis for Rate Limiting
const redisClient = redis.createClient({ url: process.env.REDIS_URL || 'redis://localhost:6379' });
redisClient.connect().catch(console.error);

const rateLimiter = new RateLimiterRedis({
    storeClient: redisClient,
    keyPrefix: 'middleware',
    points: 5000, // Very high for E2E testing
    duration: 1, // per 1 second by IP
});

const rateLimitMiddleware = (req, res, next) => {
    if (process.env.NODE_ENV === 'test') {
        return next();
    }
    rateLimiter.consume(req.ip)
        .then(() => next())
        .catch(() => res.status(429).send('Too Many Requests'));
};

app.use(rateLimitMiddleware);

// JWT Validation Middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ message: 'Access Token Required' });

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ message: 'Invalid Token' });
        req.user = user;
        next();
    });
};

// Routing
app.use('/api/v1/auth', createProxyMiddleware({
    target: process.env.AUTH_SERVICE_URL || 'http://localhost:5000',
    changeOrigin: true,
    pathRewrite: { '^/api/v1/auth': '/api/v1/auth' }
}));

// Placeholder for protected routes (e.g., admin tasks)
app.use('/api/v1/product/admin', authenticateToken, createProxyMiddleware({
    target: process.env.PRODUCT_SERVICE_URL || 'http://localhost:5001',
    changeOrigin: true,
}));

// Default routing for other services
app.use('/api/v1/product', createProxyMiddleware({ target: process.env.PRODUCT_SERVICE_URL || 'http://localhost:5001', changeOrigin: true }));
app.use('/api/v1/order', createProxyMiddleware({ target: process.env.ORDER_SERVICE_URL || 'http://localhost:5002', changeOrigin: true }));
app.use('/api/v1/inventory', createProxyMiddleware({ target: process.env.INVENTORY_SERVICE_URL || 'http://localhost:5003', changeOrigin: true }));

module.exports = app;
