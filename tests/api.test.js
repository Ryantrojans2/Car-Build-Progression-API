
process.env.DB_STORAGE = './database/test.sqlite';

const request = require('supertest');
const app = require('../server');
const { sequelize } = require('../database/setup');
const {
    User,
    Car,
    Build,
    Modification,
    TokenBlacklist
} = require('../database/models');

let token;
let headers;

async function createTestUser(username = 'testuser', email = 'test@example.com') {
    const response = await request(app)
        .post('/api/auth/register')
        .send({
            username,
            email,
            password: 'TestPassword123!'
        });

    expect(response.statusCode).toBe(201);

    const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
            email,
            password: 'TestPassword123!'
        });

    expect(loginResponse.statusCode).toBe(200);

    return loginResponse.body.token;
}

beforeAll(async () => {
    await sequelize.sync({ force: true });
});

beforeEach(async () => {
    token = await createTestUser();
    headers = { Authorization: `Bearer ${token}` };
});

afterEach(async () => {
    await TokenBlacklist.destroy({ where: {}, force: true });
    await Modification.destroy({ where: {}, force: true });
    await Build.destroy({ where: {}, force: true });
    await Car.destroy({ where: {}, force: true });
    await User.destroy({ where: {}, force: true });
});

afterAll(async () => {
    await sequelize.close();
});

// AUTHENTICATION TESTS
describe('Authentication API', () => {
    test('should register a new user', async () => {
        const response = await request(app)
            .post('/api/auth/register')
            .send({
                username: 'newuser',
                email: 'newuser@example.com',
                password: 'Password123!'
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.data.username).toBe('newuser');
    });

    test('should reject a login with an incorrect password', async () => {
        const response = await request(app)
            .post('/api/auth/login')
            .send({
                email: 'test@example.com',
                password: 'WrongPassword!'
            });

        expect(response.statusCode).toBe(401);
    });

    test('should reject access without a token', async () => {
        const response = await request(app)
            .get('/api/cars');

        expect(response.statusCode).toBe(401);
    });

    test('should revoke a token after logout', async () => {
        const logoutResponse = await request(app)
            .post('/api/auth/logout')
            .set(headers);

        expect(logoutResponse.statusCode).toBe(200);
        expect(logoutResponse.body.success).toBe(true);

        const protectedResponse = await request(app)
            .get('/api/cars')
            .set(headers);

        expect(protectedResponse.statusCode).toBe(401);
        expect(protectedResponse.body.message).toContain('logged out');
    });
});

// CAR TESTS
describe('Car API', () => {
    test('should create a car', async () => {
        const response = await request(app)
            .post('/api/cars')
            .set(headers)
            .send({
                year: 2020,
                make: 'Dodge',
                model: 'Charger R/T',
                engine: '5.7L HEMI V8'
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.data.make).toBe('Dodge');
    });

    test('should reject a car without required information', async () => {
        const response = await request(app)
            .post('/api/cars')
            .set(headers)
            .send({ year: 2020 });

        expect(response.statusCode).toBe(400);
    });

    test('should prevent one user from accessing another user car', async () => {
        const car = await request(app)
            .post('/api/cars')
            .set(headers)
            .send({
                year: 2020,
                make: 'Dodge',
                model: 'Charger',
                engine: '5.7L HEMI V8'
            });

        const secondToken = await createTestUser(
            'seconduser',
            'second@example.com'
        );

        const response = await request(app)
            .get(`/api/cars/${car.body.data.id}`)
            .set({
                Authorization: `Bearer ${secondToken}`
            });

        expect(response.statusCode).toBe(404);
    });

    test('should allow an admin to access cars from all users', async () => {
        const car = await request(app)
            .post('/api/cars')
            .set(headers)
            .send({
                year: 2020,
                make: 'Dodge',
                model: 'Charger',
                engine: '5.7L HEMI V8'
            });

        const admin = await User.create({
            username: 'admin',
            email: 'admin@example.com',
            password: 'AdminPassword123!',
            role: 'admin'
        });

        const jwt = require('jsonwebtoken');

        const adminToken = jwt.sign(
            { id: admin.id, role: admin.role },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        const response = await request(app)
            .get(`/api/cars/${car.body.data.id}`)
            .set({
                Authorization: `Bearer ${adminToken}`
            });

        expect(response.statusCode).toBe(200);
        expect(response.body.data.make).toBe('Dodge');
    });
});

// BUILD TESTS
describe('Build API', () => {
    test('should create a build', async () => {
        const car = await request(app)
            .post('/api/cars')
            .set(headers)
            .send({
                year: 2020,
                make: 'Dodge',
                model: 'Charger',
                engine: '5.7L HEMI V8'
            });

        const response = await request(app)
            .post('/api/builds')
            .set(headers)
            .send({
                carId: car.body.data.id,
                name: 'Street Build',
                horsepower: 400,
                totalCost: 2500,
                stage: 'Beginner'
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.data.name).toBe('Street Build');
    });

    test('should return 404 for a build that does not exist', async () => {
        const response = await request(app)
            .get('/api/builds/99999')
            .set(headers);

        expect(response.statusCode).toBe(404);
    });
});

// MODIFICATION TESTS
describe('Modification API', () => {
    test('should create a modification', async () => {
        const car = await request(app)
            .post('/api/cars')
            .set(headers)
            .send({
                year: 2020,
                make: 'Dodge',
                model: 'Charger',
                engine: '5.7L HEMI V8'
            });

        const build = await request(app)
            .post('/api/builds')
            .set(headers)
            .send({
                carId: car.body.data.id,
                name: 'Performance Build'
            });

        const response = await request(app)
            .post('/api/modifications')
            .set(headers)
            .send({
                buildId: build.body.data.id,
                name: 'Cold Air Intake',
                category: 'Intake',
                cost: 350,
                horsepowerGain: 10
            });

        expect(response.statusCode).toBe(201);
        expect(response.body.data.name).toBe('Cold Air Intake');
    });

    test('should return 404 for a modification that does not exist', async () => {
        const response = await request(app)
            .get('/api/modifications/99999')
            .set(headers);

        expect(response.statusCode).toBe(404);
    });
});
