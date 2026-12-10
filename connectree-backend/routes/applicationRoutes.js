const express = require('express');
const applicationController = require('../controllers/applicationController');
const {authenticate, authorizeRoles} = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/', authenticate, authorizeRoles('volunteer'), applicationController.apply)
router.get('/mine', authenticate, authorizeRoles('volunteer'), applicationController.listMine)
router.get('/program/:programId', authenticate, authorizeRoles('ngo'), applicationController.listForProgram)
router.patch('/:id', authenticate, authorizeRoles('ngo'), applicationController.review)

module.exports = router;
