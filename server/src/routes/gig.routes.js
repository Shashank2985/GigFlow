const express = require('express');
const router = express.Router();
const { createGig, getGigs, getGigById, getMyGigs } = require('../controllers/gig.controller');
const { protect } = require('../middlewares/auth.middleware');

router.route('/')
    .get(getGigs)
    .post(protect, createGig);


router.route('/my-gigs').get(protect, getMyGigs);

router.route('/:id').get(protect, getGigById);

module.exports = router;
