const express = require('express');
const {
  getDashboardStats,
  listUsers,
  listRooms,
  adminDeleteRoom,
  adminDeleteUser,
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(protect, adminOnly);

router.get('/dashboard', getDashboardStats);
router.get('/users', listUsers);
router.get('/rooms', listRooms);
router.delete('/rooms/:id', adminDeleteRoom);
router.delete('/users/:id', adminDeleteUser);

module.exports = router;
