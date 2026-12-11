const express = require('express');
const eventController = require('../controllers/eventController');
const bookingController = require('../controllers/bookingController');
const { authenticate, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(authenticate);

router.get('/', eventController.listEvents);
router.get('/search', eventController.searchEvents);
router.get('/:id', eventController.getEventById);
router.post('/:id/book', bookingController.bookEventTickets);

router.post('/', authorizeRoles('admin'), eventController.createEvent);
router.put('/:id', authorizeRoles('admin'), eventController.updateEvent);
router.delete('/:id', authorizeRoles('admin'), eventController.deleteEvent);
router.post('/:id/add-seats', authorizeRoles('admin'), eventController.addSeats);

module.exports = router;
