const express = require('express');
const programController = require('../controllers/programController');
const {authenticate, authorizeRoles} = require('../middlewares/authMiddleware');

const router = express.Router();

router.get('/', programController.list)
router.get('/mine', authenticate, authorizeRoles('ngo'), programController.listMine)
router.get('/:id', programController.getOne)
router.post('/', authenticate, authorizeRoles('ngo'), programController.create)
router.patch('/:id', authenticate, authorizeRoles('ngo'), programController.update)
router.delete('/:id', authenticate, authorizeRoles('ngo'), programController.remove)

module.exports = router;