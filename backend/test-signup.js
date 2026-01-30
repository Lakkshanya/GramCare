const axios = require('axios');

async function testSignup() {
    try {
        console.log('Sending signup request...');
        const res = await axios.post('http://localhost:5000/api/auth/signup',
            { phone: '1234567890' },
            { timeout: 5000 }
        );
        console.log('Response:', res.data);
    } catch (err) {
        console.error('Error:', err.message);
        if (err.response) {
            console.error('Response Data:', err.response.data);
        }
    }
}

testSignup();
