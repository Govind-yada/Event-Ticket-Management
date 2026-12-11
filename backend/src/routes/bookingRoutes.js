const express = require('express');
const bookingController = require('../controllers/bookingController');
const { authenticate, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate);

router.get('/me', bookingController.getMyBookings);
router.get('/', authorizeRoles('admin'), bookingController.getAllBookings);
router.post('/:id/cancel', bookingController.cancelUserBooking);

module.exports = router;
