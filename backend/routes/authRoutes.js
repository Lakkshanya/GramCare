const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/signup', authController.signup); // Request OTP
router.post('/verify-otp', authController.verifyOTP); // Verify & Login/Register
router.post('/role', authMiddleware, authController.updateRole); // Select Role

module.exports = router;
