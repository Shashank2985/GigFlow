const User = require('../models/User.model');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const generateToken = (res, userId) => {
    const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
        expiresIn: '30d',
    });

    res.cookie('jwt', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV !== 'development', // Use secure cookies in production
        sameSite: 'strict', // Prevent CSRF attacks
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
    const { name, email, password } = req.body;

    const userExists = await User.findOne({ email });

    if (userExists) {
        res.status(400);
        throw new Error('User already exists');
    }

    const user = await User.create({
        name,
        email,
        password,
    });

    if (user) {
        generateToken(res, user._id);
        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
        });
    } else {
        res.status(400);
        throw new Error('Invalid user data');
    }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const authUser = async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
        generateToken(res, user._id);
        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
        });
    } else {
        res.status(401);
        throw new Error('Invalid email or password');
    }
};

// @desc    Logout user / clear cookie
// @route   POST /api/auth/logout
// @access  Public
const logoutUser = (req, res) => {
    res.cookie('jwt', '', {
        httpOnly: true,
        expires: new Date(0),
    });
    res.status(200).json({ message: 'Logged out successfully' });
};

// @desc    Get user profile
// @route   GET /api/auth/me
// @access  Private
const getUserProfile = async (req, res) => {
    const user = {
        _id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        bio: req.user.bio,
        title: req.user.title,
        skills: req.user.skills,
        education: req.user.education,
        experience: req.user.experience,
        savedGigs: req.user.savedGigs,
    }
    res.status(200).json(user);
};

// @desc    Get user by ID (Public Profile)
// @route   GET /api/auth/users/:id
// @access  Private
const getUserById = async (req, res) => {
    const user = await User.findById(req.params.id).select('-password -savedGigs');

    if (user) {
        res.json(user);
    } else {
        res.status(404);
        throw new Error('User not found');
    }
};

// @desc    Update user profile
// @route   PUT /api/auth/profile
// @access  Private
const updateUserProfile = async (req, res) => {
    console.log("Incoming profile payload:", req.body);
    console.log("Experience received:", req.body.experience);
    const user = await User.findById(req.user._id);

    if (user) {
        user.name = req.body.name || user.name;
        user.email = req.body.email || user.email;
        user.bio = req.body.bio || user.bio;
        user.title = req.body.title || user.title;
        user.skills = req.body.skills || user.skills;
        user.education = req.body.education || user.education;
        user.experience = req.body.experience || user.experience;

        if (req.body.password) {
            user.password = req.body.password;
        }

        const updatedUser = await user.save();

        res.json({
            _id: updatedUser._id,
            name: updatedUser.name,
            email: updatedUser.email,
            bio: updatedUser.bio,
            title: updatedUser.title,
            skills: updatedUser.skills,
            education: updatedUser.education,
            experience: updatedUser.experience,
            savedGigs: updatedUser.savedGigs,
        });
    } else {
        res.status(404);
        throw new Error('User not found');
    }
};

// @desc    Toggle saved gig
// @route   POST /api/auth/saved-gigs/:id
// @access  Private
const toggleSavedGig = async (req, res) => {
    const user = await User.findById(req.user._id);
    const gigId = req.params.id;

    // Convert ObjectIds to strings for comparison
    const savedGigsStrings = user.savedGigs.map(id => id.toString());

    if (savedGigsStrings.includes(gigId)) {
        user.savedGigs = user.savedGigs.filter((id) => id.toString() !== gigId);
        await user.save();
        res.json({ message: 'Gig removed from saved', savedGigs: user.savedGigs });
    } else {
        user.savedGigs.push(gigId);
        await user.save();
        res.json({ message: 'Gig saved', savedGigs: user.savedGigs });
    }
};

// @desc    Get saved gigs
// @route   GET /api/auth/saved-gigs
// @access  Private
const getSavedGigs = async (req, res) => {
    const user = await User.findById(req.user._id).populate({
        path: 'savedGigs',
        populate: { path: 'ownerId', select: 'name email' } // Populate owner details of saved gigs
    });

    res.json(user.savedGigs);
};

module.exports = {
    registerUser,
    authUser,
    logoutUser,
    getUserProfile,
    updateUserProfile,
    toggleSavedGig,
    getSavedGigs,
    getUserById
};
