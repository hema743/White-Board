const express = require('express');
const {
  createRoom,
  joinRoom,
  getRoomByCode,
  getRoomMessages,
  getRoomComments,
  getRoomActivity,
  deleteRoom,
} = require('../controllers/roomController');
const { protect } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect);

router.post('/', createRoom);
router.post('/join', joinRoom);
router.get('/:code', getRoomByCode);
router.get('/:code/messages', getRoomMessages);
router.get('/:code/comments', getRoomComments);
router.get('/:code/activity', getRoomActivity);
router.delete('/:code', deleteRoom);

module.exports = router;
