const request = require('supertest');
const app = require('./src/app');
const sequelize = require('./src/config/database');

beforeAll(async () => {
    await sequelize.sync({ force: true });
});

afterAll(async () => {
    await sequelize.close();
});

describe('Auth Service - Registration', () => {
    it('should register a new user successfully', async () => {
        const res = await request(app)
            .post('/api/v1/auth/register')
            .send({
                email: 'test@example.com',
                password: 'Password123!',
                role: 'user'
            });
        expect(res.statusCode).toEqual(201);
        expect(res.body).toHaveProperty('userId');
    });

    it('should fail with invalid email', async () => {
        const res = await request(app)
            .post('/api/v1/auth/register')
            .send({
                email: 'invalid-email',
                password: 'Password123!',
                role: 'user'
            });
        expect(res.statusCode).toEqual(400);
    });
});

describe('Auth Service - Login', () => {
    it('should login successfully and return a JWT', async () => {
        // This is a placeholder since we haven't implemented DB yet
        const res = await request(app)
            .post('/api/v1/auth/login')
            .send({
                email: 'test@example.com',
                password: 'Password123!'
            });
        expect(res.statusCode).toEqual(200);
        expect(res.body).toHaveProperty('token');
    });

    it('should fail with incorrect credentials', async () => {
        const res = await request(app)
            .post('/api/v1/auth/login')
            .send({
                email: 'test@example.com',
                password: 'wrongpassword'
            });
        expect(res.statusCode).toEqual(401);
    });
});
