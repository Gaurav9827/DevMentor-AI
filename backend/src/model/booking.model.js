import mongoose from "mongoose"


const bookingSchema = new mongoose.Schema({

    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    mentor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Mentor",
        required: true
    },
    slotId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true
    },

    startAt: {
        type: Date,
        required: true
    },
    question: {
        type: String,
        required: true,
        trim: true,
        maxlength: 1000
    },
    amount: {
        type: Number,
        required: true,
        min: 100
    },
    currency: {
        type: String,
        enum: ['INR', 'USD'],
        required: true
    },
    orderId: {
        type: String,
        required: true,
        unique: true
    },
    paymentId: {
        type: String
    },
    status: {

        type: String,
        enum: ['pending', 'confirmed', 'refund_due', 'completed', 'refunded'],
        default: 'pending',
    }
}, { timpestamps: true })

const bookingModel = mongoose.model("Booking", bookingSchema)

export default bookingModel