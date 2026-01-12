const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const EducationSchema = new mongoose.Schema({
    degree: { type: String },
    college: { type: String },
    startYear: { type: String },
    endYear: { type: String },
});

const ExperienceSchema = new mongoose.Schema({
    role: { type: String },
    company: { type: String },
    startDate: { type: String },
    endDate: { type: String },
    description: { type: String },
});

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
    },
    bio: {
        type: String,
        default: '',
    },
    title: {
        type: String,
        default: '',
    },
    skills: {
        type: [String],
        default: [],
    },
    education: [EducationSchema],
    experience: [ExperienceSchema],
    savedGigs: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Gig',
    }],
}, { timestamps: true });

// Match user entered password to hashed password in database
userSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

// Encrypt password using bcrypt
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) {
        next();
    }

    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
});

const User = mongoose.model('User', userSchema);

module.exports = User;
