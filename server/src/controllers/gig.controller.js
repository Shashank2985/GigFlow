const Gig = require('../models/Gig.model');
const Bid = require('../models/Bid.model');

// @desc    Create a gig
// @route   POST /api/gigs
// @access  Private
const createGig = async (req, res) => {
    const { title, description, budget } = req.body;

    if (!title || !description || !budget) {
        res.status(400);
        throw new Error('Please add all fields');
    }

    const gig = await Gig.create({
        title,
        description,
        budget,
        ownerId: req.user.id,
    });

    res.status(201).json(gig);
};

// @desc    Get gigs
// @route   GET /api/gigs
// @access  Public
const getGigs = async (req, res) => {
    const keyword = req.query.search
        ? {
            title: {
                $regex: req.query.search,
                $options: 'i',
            },
        }
        : {};

    const gigs = await Gig.find({ ...keyword, status: 'open' }).sort({ createdAt: -1 });

    res.status(200).json(gigs);
};

// @desc    Get gig by ID
// @route   GET /api/gigs/:id
// @access  Private
const getGigById = async (req, res) => {
    const gig = await Gig.findById(req.params.id).populate('ownerId', 'name email');

    if (!gig) {
        res.status(404);
        throw new Error('Gig not found');
    }

    let myBid = null;
    if (req.user) {
        myBid = await Bid.findOne({ gigId: req.params.id, freelancerId: req.user.id });
    }

    res.status(200).json({ ...gig.toObject(), myBid });
}

// @desc    Get user's gigs
// @route   GET /api/gigs/my-gigs
// @access  Private
const getMyGigs = async (req, res) => {
    const gigs = await Gig.find({ ownerId: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json(gigs);
};

module.exports = {
    createGig,
    getGigs,
    getGigById,
    getMyGigs
};
