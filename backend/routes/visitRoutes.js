const express = require('express');
const router = express.Router();
const visitController = require('../controllers/visitController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.post('/', visitController.saveVisit);
router.post('/sync', visitController.syncVisits);
router.get('/pending', visitController.getDoctorPendingVisits);
router.put('/:visitId/prescription', visitController.submitPrescription);

module.exports = router;
