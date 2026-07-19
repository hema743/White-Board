const express = require('express');
const { updateProfile, updateAvatar, getRecentRooms } = require('../controllers/userController');
const { protect } = require('../middlewares/authMiddleware');
const upload = require('../middlewares/uploadMiddleware');

const router = express.Router();

router.use(protect);

router.put('/profile', updateProfile);
router.put('/avatar', upload.single('avatar'), updateAvatar);
router.get('/recent-rooms', getRecentRooms);

module.exports = router;
