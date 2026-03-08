const request = require('supertest');
const app = require('./src/app');
const redis = require('redis');

let redisClient;

beforeAll(async () => {
    redisClient = redis.createClient({ url: 'redis://localhost:6379' });
    await redisClient.connect();
});

afterAll(async () => {
    await redisClient.quit();
});

describe('API Gateway - Basic Routing', () => {
    it('should proxy health check to auth service', async () => {
        const res = await request(app).get('/api/v1/auth/health');
        // Note: This requires auth-service to be running
        expect([200, 503, 504]).toContain(res.statusCode);
    });

    it('should return 404 for unknown routes', async () => {
        const res = await request(app).get('/api/v1/unknown');
        expect(res.statusCode).toEqual(404);
    });
});

describe('API Gateway - Rate Limiting', () => {
    it('should allow requests within limit', async () => {
        const res = await request(app).get('/api/v1/auth/health');
        expect(res.statusCode).not.toEqual(429);
    });
});

describe('API Gateway - Security', () => {
    it('should block requests to protected routes without a token', async () => {
        // Assuming /api/v1/products/admin is protected
        const res = await request(app).post('/api/v1/product/admin/add');
        expect(res.statusCode).toEqual(401);
    });
});
