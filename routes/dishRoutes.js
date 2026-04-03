const express = require('express');
const router = express.Router();
const { getDishes, getDish, createDish, updateDish, deleteDish } = require('../controllers/dishController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.get('/',        getDishes);
router.get('/:id',     getDish);
router.post('/',       protect, adminOnly, createDish);
router.put('/:id',     protect, adminOnly, updateDish);
router.delete('/:id',  protect, adminOnly, deleteDish);

module.exports = router;