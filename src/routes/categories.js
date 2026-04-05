const express = require('express');
const router = express.Router();
const { isAuthenticated } = require('../middleware/auth');
const categoriesController = require('../controllers/categoriesController');

router.get('/', isAuthenticated, categoriesController.getAll);
router.post('/', isAuthenticated, categoriesController.create);
router.put('/:id', isAuthenticated, categoriesController.update);
router.delete('/:id', isAuthenticated, categoriesController.remove);

module.exports = router;
