const express = require('express');
const recommendationController = require('../controllers/recommendationController');
const {authenticate, authorizeRoles} = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/', authenticate, authorizeRoles('volunteer'), recommendationController.recommend)

module.exports = router;
