const User = require('../models/User');
const jwt = require('jsonwebtoken');
const redisClient = require('../config/redis');

// Generate Mock OTP
const generateOTP = () => {
    return '123456'; // FIXED MOCK OTP
};

exports.signup = async (req, res) => {
    try {
        const { phone } = req.body;
        if (!phone) return res.status(400).json({ message: 'Phone number is required' });

        // Check if user exists (Optional: can just send OTP anyway for login/signup flows)
        // For strict signup: check existence. 
        // Logic: Generate OTP -> Store in Redis -> Send to User

        const otp = generateOTP();
        // Store OTP in Redis with expiry (300 seconds = 5 mins)
        await redisClient.setEx(`OTP:${phone}`, 300, otp);

        console.log(`OTP for ${phone}: ${otp}`); // For debugging

        res.status(200).json({ message: 'OTP sent successfully', otp: otp }); // Sending OTP in response for demo
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.verifyOTP = async (req, res) => {
    try {
        const { phone, otp } = req.body;

        const storedOTP = await redisClient.get(`OTP:${phone}`);

        if (!storedOTP || storedOTP !== otp) {
            return res.status(400).json({ message: 'Invalid or Expired OTP' });
        }

        // Check if user exists, else create
        let user = await User.findOne({ where: { phone } });
        let isNewUser = false;

        if (!user) {
            user = await User.create({ phone });
            isNewUser = true;
        }

        // Generate Token
        // If role is null, they need to complete profile/role selection
        const token = jwt.sign(
            { id: user.id, phone: user.phone, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '7d' }
        );

        // Clear OTP
        await redisClient.del(`OTP:${phone}`);

        res.status(200).json({
            message: 'Verification Successful',
            token,
            user,
            isNewUser
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};

exports.updateRole = async (req, res) => {
    try {
        const { role } = req.body;
        const userId = req.user.id; // From middleware

        if (!['Mediator', 'Doctor', 'Admin'].includes(role)) {
            return res.status(400).json({ message: 'Invalid Role' });
        }

        const user = await User.findByPk(userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        user.role = role;
        await user.save();

        res.status(200).json({ message: 'Role updated successfully', user });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server Error' });
    }
};
