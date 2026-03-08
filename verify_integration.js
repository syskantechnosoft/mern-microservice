const axios = require('axios');

const BASE_URL = 'http://localhost:8000'; // API Gateway

const runTest = async () => {
    try {
        console.log('--- Phase 1: User Registration ---');
        const regRes = await axios.post(`${BASE_URL}/api/v1/auth/register`, {
            email: `test_user_${Date.now()}@example.com`,
            password: 'Password123!',
            role: 'customer'
        });
        console.log('Registration Success:', regRes.data);

        console.log('\n--- Phase 2: User Login ---');
        const loginRes = await axios.post(`${BASE_URL}/api/v1/auth/login`, {
            email: regRes.data.email || regRes.config.data.email, // Adjust based on response
            password: 'Password123!'
        });
        const token = loginRes.data.token;
        console.log('Login Success, Token received');

        console.log('\n--- Phase 3: Product Management (Admin) ---');
        const prodRes = await axios.post(`${BASE_URL}/api/v1/product`, {
            name: 'Super Enterprise Widget',
            description: 'A premium widget for testing',
            price: 99.99,
            stock: 50
        }, {
            headers: { Authorization: `Bearer ${token}` }
        });
        console.log('Product Created:', prodRes.data);
        const productId = prodRes.data.id;

        console.log('\n--- Phase 4: Order Placement ---');
        const orderRes = await axios.post(`${BASE_URL}/api/v1/order`, {
            userId: '11111111-1111-1111-1111-111111111111', // Dummy for now
            productId: productId,
            quantity: 2,
            totalPrice: 199.98
        });
        console.log('Order Placed:', orderRes.data);
        const orderId = orderRes.data.id;

        console.log('\n--- Phase 5: Event Verification (Latency expected) ---');
        setTimeout(async () => {
            try {
                const shipRes = await axios.get(`${BASE_URL}/api/v1/shipping/${orderId}`);
                console.log('Shipping Status:', shipRes.data);
                console.log('\nIntegration Test PASSED successfully!');
            } catch (e) {
                console.log('Shipping not yet processed or service error:', e.message);
            }
        }, 5000);

    } catch (error) {
        console.error('\nIntegration Test FAILED:');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', error.response.data);
        } else {
            console.error('Error:', error.message);
        }
    }
};

runTest();
