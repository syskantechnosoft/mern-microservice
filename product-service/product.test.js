const request = require('supertest');
const app = require('./src/app');
const sequelize = require('./src/config/database');
const redis = require('redis');

let redisClient;

beforeAll(async () => {
    await sequelize.sync({ force: true });
    redisClient = redis.createClient({ url: 'redis://localhost:6379' });
    await redisClient.connect();
});

afterAll(async () => {
    if (redisClient) await redisClient.quit();
    await sequelize.close();
});

describe('Product Service - Catalog', () => {
    it('should create and then fetch a product (via DB then Cache)', async () => {
        // 1. Create
        const newProduct = await request(app)
            .post('/api/v1/product')
            .send({
                name: 'Gaming Laptop',
                description: 'High performance laptop',
                price: 1500.00,
                stock: 10
            });
        expect(newProduct.statusCode).toEqual(201);
        const productId = newProduct.body.id;

        // 2. Fetch (This should hit DB and populate cache)
        const res1 = await request(app).get(`/api/v1/product/${productId}`);
        expect(res1.statusCode).toEqual(200);
        expect(res1.body.name).toEqual('Gaming Laptop');

        // 3. Fetch again (This should hit cache)
        const res2 = await request(app).get(`/api/v1/product/${productId}`);
        expect(res2.statusCode).toEqual(200);
        expect(res2.body.name).toEqual('Gaming Laptop');
    });

    it('should return 404 for non-existent product', async () => {
        const res = await request(app).get('/api/v1/product/00000000-0000-0000-0000-000000000000');
        expect(res.statusCode).toEqual(404);
    });
});
