const express = require('express');
const router = express.Router();
const recordingController = require('../controllers/recordingController');

router.post('/:roomId/start', recordingController.start);
router.post('/:roomId/stop', recordingController.stop);
router.get('/:roomId', recordingController.list);

module.exports = router;
