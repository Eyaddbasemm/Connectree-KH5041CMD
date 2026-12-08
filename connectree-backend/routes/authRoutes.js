const express = require('express');
const authController = require('../controllers/authController');
const {authenticate} = require('../middlewares/authMiddleware');
const { loginLimiter } = require('../middlewares/rateLimiter');

const router = express.Router();

router.post('/signup', authController.signup);
router.post('/login', loginLimiter, authController.login);
router.post('/logout', authenticate, authController.logout);
router.get('/me', authenticate, authController.getMe);


module.exports = router;