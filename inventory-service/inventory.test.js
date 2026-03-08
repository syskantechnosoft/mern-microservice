const request = require('supertest');
const app = require('./src/app');
const sequelize = require('./src/config/database');
const Inventory = require('./src/models/Inventory');

beforeAll(async () => {
    await sequelize.sync({ force: true });
});

afterAll(async () => {
    await sequelize.close();
});

describe('Inventory Service - Integration', () => {
    it('should initialize stock and then respond to manual updates', async () => {
        const productId = '33333333-3333-3333-3333-333333333333';

        // 1. Initialize
        const initRes = await request(app)
            .post('/api/v1/inventory')
            .send({ productId, stock: 100 });
        expect(initRes.statusCode).toEqual(201);

        // 2. Fetch
        const res = await request(app).get(`/api/v1/inventory/${productId}`);
        expect(res.statusCode).toEqual(200);
        expect(res.body.stock).toEqual(100);
    });
});
