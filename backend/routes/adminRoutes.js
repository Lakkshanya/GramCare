const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');

// Admin restrictions logic
const isAdmin = (req, res, next) => {
    if (req.user.role !== 'Admin') return res.status(403).json({ message: 'Admin access required' });
    next();
};

router.use(authMiddleware);
router.use(isAdmin);

// Admin APIs as per Architecture Spec
router.get('/analytics', adminController.getAnalytics);
router.get('/emergency/logs', adminController.getEmergencyLogs);
router.get('/sync/logs', adminController.getSyncLogs);
router.post('/users', adminController.createUser);
router.get('/users', adminController.getAllUsers);
router.put('/users/:userId', adminController.approveUser);

module.exports = router;
