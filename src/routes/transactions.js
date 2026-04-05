const express = require('express');
const router = express.Router();
const { isAuthenticated } = require('../middleware/auth');
const transactionsController = require('../controllers/transactionsController');

router.get('/', isAuthenticated, transactionsController.getAll);
router.post('/', isAuthenticated, transactionsController.create);
router.put('/:id', isAuthenticated, transactionsController.update);
router.delete('/:id', isAuthenticated, transactionsController.remove);

module.exports = router;
