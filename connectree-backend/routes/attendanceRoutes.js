const express = require('express');
const attendanceController = require('../controllers/attendanceController');
const {authenticate, authorizeRoles} = require('../middlewares/authMiddleware');

const router = express.Router();

router.post('/', authenticate, authorizeRoles('volunteer'), attendanceController.logHours)
router.get('/mine', authenticate, authorizeRoles('volunteer'), attendanceController.listMine)
router.get('/program/:programId', authenticate, authorizeRoles('ngo'), attendanceController.listForProgram)
router.patch('/:id/verify', authenticate, authorizeRoles('ngo'), attendanceController.verify)
router.delete('/:id', authenticate, authorizeRoles('ngo'), attendanceController.reject)

module.exports = router;
