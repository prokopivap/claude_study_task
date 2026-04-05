const express = require('express');
const router = express.Router();
const { isAuthenticated } = require('../middleware/auth');
const budgetController = require('../controllers/budgetController');

router.get('/', isAuthenticated, budgetController.getAll);
router.post('/', isAuthenticated, budgetController.create);
router.put('/:id', isAuthenticated, budgetController.update);

module.exports = router;
