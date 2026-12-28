import mongoose from "mongoose";

const slotSchema = new mongoose.Schema({
    createdAt: {
        type: Date,
        required: true,
    },
    isBooked: {
        type: Boolean,
        default: false
    },
})




const mentorSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true,
    },
    bio: {
        type: String,
        required: true,
        trim: true,
        minlength: 10,
        maxlength: 500
    },
    skills: {
        type: [{
            type: String,
            trim: true,
            lowercase: true
        }],
        required: true,
        validate: {
            validator: (skills) => Array.isArray(skills) && skills.length > 0,
            message: 'Add at least one skill'
        }
    },
    price: {
        amount: {
            type: Number,
            required: true,
            min: 100
        },
        currency: {
            type: String,
            enum: ["INR", "USD"],
            default: "INR"
        }

    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending'
    },
    slot: [slotSchema]


}, {
    timestamps: true
})

const mentorModel = mongoose.model("Mentor", mentorSchema)

export default mentorModel