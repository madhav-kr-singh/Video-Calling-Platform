const express = require('express');
const router = express.Router();
const roomController = require('../controllers/roomController');

router.get('/', roomController.listRooms);
router.post('/', roomController.createRoom);
router.get('/:id', roomController.getRoom);
router.post('/:id/join', roomController.joinRoom);
router.delete('/:id/leave', roomController.leaveRoom);

module.exports = router;
