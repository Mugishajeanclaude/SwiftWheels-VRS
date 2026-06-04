const express = require('express');
const router = express.Router();
const { reservationRental } = require('../controllers/reportController');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);

router.get('/reservation-rental', reservationRental);

module.exports = router;
 