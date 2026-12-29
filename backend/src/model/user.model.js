import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({

    name:
    {
        type: String,
        required: true,
        trim: true
    },
    email:
    {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password:
    {
        type: String,
        select: false,
        required: function () {
            return !this.googleId
        }
    },

    googleId: {
        type: String,
        unique: true,
        sparse: true
    },
    refreshToken:
    {
        type: String,
        select: false
    },
    role:
    {
        type: String,
        enum: ['student', 'mentor', 'admin'],
        default: 'student'
    },
    roleSelected: {
        type: Boolean,
        default: true
    }
}, { timestamps: true });


userSchema.pre('save', async function () {
    if (this.isModified('password')) this.password = await bcrypt.hash(this.password, 10);
});



userSchema.methods.comparePassword = async function (candidate) {
    return bcrypt.compare(candidate, this.password);
};

const userModel = mongoose.model('User', userSchema);
export default userModel