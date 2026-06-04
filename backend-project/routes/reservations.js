const express = require('express');
const router = express.Router();
const { list, getById, create, update, remove } = require('../controllers/reservationController');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);

router.get('/', list);
router.get('/:id', getById);
router.post('/', create);
router.put('/:id', update);
router.delete('/:id', remove);

module.exports = router;
