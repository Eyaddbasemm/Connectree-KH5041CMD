const express = require('express');
const ngoController = require('../controllers/ngoController');
const {authenticate, authorizeRoles} = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/apply', authenticate, authorizeRoles('volunteer'), ngoController.apply)
router.get('/me', authenticate, ngoController.getMyProfile)
router.get('/', authenticate, authorizeRoles('admin'), ngoController.listNgos)
router.patch('/:id/verify', authenticate, authorizeRoles('admin'), ngoController.reviewNgo)

module.exports = router;