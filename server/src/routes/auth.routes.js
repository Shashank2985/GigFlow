const express = require('express');
const router = express.Router();
const {
    registerUser,
    authUser,
    logoutUser,
    getUserProfile,
    updateUserProfile,
    toggleSavedGig,
    getSavedGigs,
    getUserById
} = require('../controllers/auth.controller');
const { protect } = require('../middlewares/auth.middleware');

router.post('/register', registerUser);
router.post('/login', authUser);
router.post('/logout', logoutUser);
router.get('/me', protect, getUserProfile);
router.put('/profile', protect, updateUserProfile);
router.get('/saved-gigs', protect, getSavedGigs);
router.post('/saved-gigs/:id', protect, toggleSavedGig);
router.get('/users/:id', protect, getUserById);

module.exports = router;
