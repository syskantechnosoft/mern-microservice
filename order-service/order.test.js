const request = require('supertest');
const app = require('./src/app');
const sequelize = require('./src/config/database');
const { producer } = require('./src/config/kafka');

beforeAll(async () => {
    await sequelize.sync({ force: true });
    // In tests, we might want to mock Kafka producer to avoid dependency on running Kafka
    // but for integration tests, we assume it's running.
    // For TDD, let's mock it for now to pass the logic tests.
    jest.spyOn(producer, 'connect').mockResolvedValue(true);
    jest.spyOn(producer, 'send').mockResolvedValue([{ topicName: 'order-events', partition: 0, errorCode: 0 }]);
});

afterAll(async () => {
    await sequelize.close();
    jest.restoreAllMocks();
});

describe('Order Service - Placement', () => {
    it('should place an order and emit an event', async () => {
        const res = await request(app)
            .post('/api/v1/order')
            .send({
                userId: '11111111-1111-1111-1111-111111111111',
                productId: '22222222-2222-2222-2222-222222222222',
                quantity: 2,
                totalPrice: 3000.00
            });

        expect(res.statusCode).toEqual(201);
        expect(res.body).toHaveProperty('id');
        expect(res.body.status).toEqual('placed');
        expect(producer.send).toHaveBeenCalled();
    });
});
