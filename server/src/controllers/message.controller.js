const Message = require('../models/Message.model');
const Gig = require('../models/Gig.model');
const Bid = require('../models/Bid.model');
const { getIo } = require('../sockets/socket');

// @desc    Get messages for a gig
// @route   GET /api/messages/:gigId
// @access  Private
const getMessages = async (req, res) => {
    const { gigId } = req.params;

    // Authorization check
    const gig = await Gig.findById(gigId);
    if (!gig) {
        res.status(404);
        throw new Error('Gig not found');
    }

    const isOwner = gig.ownerId.toString() === req.user.id;
    let isHiredFreelancer = false;

    if (!isOwner) {
        const bid = await Bid.findOne({ gigId, freelancerId: req.user.id, status: 'hired' });
        if (bid) {
            isHiredFreelancer = true;
        }
    }

    if (!isOwner && !isHiredFreelancer) {
        res.status(401);
        throw new Error('Not authorized to view messages');
    }

    const messages = await Message.find({ gigId }).sort({ createdAt: 1 });
    res.status(200).json(messages);
};

// @desc    Send a message
// @route   POST /api/messages/:gigId
// @access  Private
const sendMessage = async (req, res) => {
    const { gigId } = req.params;
    const { message } = req.body;

    if (!message) {
        res.status(400);
        throw new Error('Message content is required');
    }

    const gig = await Gig.findById(gigId);
    if (!gig) {
        res.status(404);
        throw new Error('Gig not found');
    }

    // Determine receiver
    let receiverId;
    if (gig.ownerId.toString() === req.user.id) {
        // Sender is owner, receiver is hired freelancer
        const hiredBid = await Bid.findOne({ gigId, status: 'hired' });
        if (!hiredBid) {
            res.status(400);
            throw new Error('No freelancer hired for this gig yet');
        }
        receiverId = hiredBid.freelancerId;
    } else {
        // Sender is freelancer, receiver is owner
        // Check if sender is the hired freelancer
        const bid = await Bid.findOne({ gigId, freelancerId: req.user.id, status: 'hired' });
        if (!bid) {
            res.status(401);
            throw new Error('You are not hired for this gig');
        }
        receiverId = gig.ownerId;
    }

    const newMessage = await Message.create({
        gigId,
        senderId: req.user.id,
        receiverId,
        message,
    });

    try {
        const io = getIo();
        io.to(`gig_${gigId}`).emit('new_message', newMessage);
    } catch (error) {
        console.error('Socket emission failed:', error);
    }

    res.status(201).json(newMessage);
};

// @desc    Get all conversations for a user
// @route   GET /api/messages/conversations
// @access  Private
const getConversations = async (req, res) => {
    try {
        // Find all gigs where user is owner and has hired someone
        const ownedGigs = await Gig.find({ ownerId: req.user.id, status: 'assigned' });

        // Find all bids where user is hired
        const hiredBids = await Bid.find({ freelancerId: req.user.id, status: 'hired' }).populate('gigId');
        const hiredGigs = hiredBids.map(bid => bid.gigId);

        const conversations = [];

        // Process owned gigs
        for (const gig of ownedGigs) {
            const hiredBid = await Bid.findOne({ gigId: gig._id, status: 'hired' }).populate('freelancerId', 'name email');
            if (hiredBid) {
                const latestMessage = await Message.findOne({ gigId: gig._id }).sort({ createdAt: -1 });
                conversations.push({
                    gigId: gig._id,
                    gigTitle: gig.title,
                    otherUser: hiredBid.freelancerId,
                    latestMessage: latestMessage ? latestMessage.message : 'No messages yet',
                    updatedAt: latestMessage ? latestMessage.createdAt : gig.updatedAt
                });
            }
        }

        // Process hired gigs
        for (const gig of hiredGigs) {
            if (!gig) continue;
            // Need to populate owner
            const owner = await Gig.findById(gig._id).populate('ownerId', 'name email');
            const latestMessage = await Message.findOne({ gigId: gig._id }).sort({ createdAt: -1 });
            conversations.push({
                gigId: gig._id,
                gigTitle: gig.title,
                otherUser: owner.ownerId,
                latestMessage: latestMessage ? latestMessage.message : 'No messages yet',
                updatedAt: latestMessage ? latestMessage.createdAt : gig.updatedAt
            });
        }

        // Sort by latest activity
        conversations.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

        res.status(200).json(conversations);
    } catch (error) {
        console.error(error);
        res.status(500);
        throw new Error('Server error fetching conversations');
    }
};

module.exports = {
    getMessages,
    sendMessage,
    getConversations
};
