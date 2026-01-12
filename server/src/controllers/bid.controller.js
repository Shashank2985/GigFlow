const mongoose = require('mongoose');
const Bid = require('../models/Bid.model');
const Gig = require('../models/Gig.model');

// @desc    Place a bid
// @route   POST /api/bids
// @access  Private
const placeBid = async (req, res) => {
    const { gigId, message, price } = req.body;

    const gig = await Gig.findById(gigId);

    if (!gig) {
        res.status(404);
        throw new Error('Gig not found');
    }

    if (gig.ownerId.toString() === req.user.id) {
        res.status(400);
        throw new Error('You cannot bid on your own gig');
    }

    if (gig.status !== 'open') {
        res.status(400);
        throw new Error('Gig is already assigned');
    }

    const bidExists = await Bid.findOne({ gigId, freelancerId: req.user.id });

    if (bidExists) {
        res.status(400);
        throw new Error('You have already placed a bid on this gig');
    }

    const bid = await Bid.create({
        gigId,
        freelancerId: req.user.id,
        message,
        price,
    });

    res.status(201).json(bid);
};

// @desc    Get bids by gig ID
// @route   GET /api/bids/:gigId
// @access  Private (Owner Only)
const getBidsByGigId = async (req, res) => {
    const gig = await Gig.findById(req.params.gigId);

    if (!gig) {
        res.status(404);
        throw new Error('Gig not found');
    }

    if (gig.ownerId.toString() !== req.user.id) {
        res.status(401);
        throw new Error('Not authorized to view bids for this gig');
    }

    const bids = await Bid.find({ gigId: req.params.gigId }).populate('freelancerId', 'name email');

    res.status(200).json(bids);
};

// @desc    Hire freelancer (Atomic with MongoDB Transaction)
// @route   PATCH /api/bids/:bidId/hire
// @access  Private (Owner Only)
const hireFreelancer = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        await session.withTransaction(async () => {
            const bid = await Bid.findById(req.params.bidId).session(session);

            if (!bid) {
                res.status(404);
                throw new Error('Bid not found');
            }

            const gig = await Gig.findById(bid.gigId).session(session);

            if (!gig) {
                res.status(404);
                throw new Error('Gig not found');
            }

            if (gig.ownerId.toString() !== req.user.id) {
                res.status(401);
                throw new Error('Not authorized to hire for this gig');
            }

            if (gig.status === 'assigned') {
                res.status(400);
                throw new Error('Gig already assigned to another freelancer');
            }

            // Double check if any other bid is already 'hired' for this gig (safety net)
            const hiredBidExists = await Bid.findOne({ gigId: gig._id, status: 'hired' }).session(session);
            if (hiredBidExists) {
                res.status(400);
                throw new Error('Another freelancer has already been hired for this gig');
            }

            // 1. Update selected bid status to hired
            bid.status = 'hired';
            await bid.save({ session });

            // 2. Update gig status to assigned
            gig.status = 'assigned';
            await gig.save({ session });

            // 3. Reject all other bids for this gig
            await Bid.updateMany(
                { gigId: gig._id, _id: { $ne: bid._id } },
                { status: 'rejected' }
            ).session(session);

            // 4. Emit real-time event (after commit info is ready)
            // Note: withTransaction handles commit/abort automatically.
            // We pass the data out of the transaction block.
            req.hireData = { bid, gig };
        });

        // Emit real-time notification after successful commit
        const { bid, gig } = req.hireData;
        try {
            const { getIo } = require('../sockets/socket');
            const io = getIo();
            io.to(bid.freelancerId.toString()).emit('hire_notification', {
                gigTitle: gig.title,
                message: `You have been hired for ${gig.title}!`
            });
        } catch (socketError) {
            console.error('Socket emission failed:', socketError.message);
        }

        res.status(200).json({ message: 'Freelancer hired successfully', bid });

    } catch (error) {
        console.error('Hire Transaction Error:', error.message);
        // Errors thrown inside withTransaction will cause an abort
        // We handle the response based on the error
        if (res.statusCode === 200) res.status(500);
        res.json({ message: error.message || 'Transaction failed' });
    } finally {
        session.endSession();
    }
};

// @desc    Get user's bids
// @route   GET /api/bids/my-bids
// @access  Private
const getMyBids = async (req, res) => {
    const bids = await Bid.find({ freelancerId: req.user.id })
        .populate('gigId', 'title status ownerId')
        .sort({ createdAt: -1 });
    res.status(200).json(bids);
};

module.exports = {
    placeBid,
    getBidsByGigId,
    hireFreelancer,
    getMyBids,
};
