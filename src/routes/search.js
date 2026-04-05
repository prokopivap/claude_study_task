const express = require('express');
const router = express.Router();
const { isAuthenticated } = require('../middleware/auth');
const searchController = require('../controllers/searchController');

router.get('/', isAuthenticated, searchController.search);

module.exports = router;
