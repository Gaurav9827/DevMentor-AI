import mongoose from "mongoose"
import { AppError } from "../utils/AppError.js"
import { createBookingRecord, findById, findByOrder, moveStatus } from "../dao/booking.dao.js"
import { confirmSlot, findMentorByUser, holdSlot } from "../dao/mentor.dao.js"
import { razorpay } from "../config/razorpay.js"
import { sendSuccess } from "../utils/apiResponse.js"
import { env } from "../config/env.js"
import { createHmac, timingSafeEqual } from 'node:crypto'



const getOwnBooking = async (req) => {

    if (!mongoose.isValidObjectId(req.params.id)) {
        throw new AppError(400, "Invalid id")
    }

    const booking = await findById(req.params.id)

    const mentor = req.user.role === "mentor" ? await findMentorByUser(req.user.id) : null

    const mine = booking && (String(booking.student) === req.user.id || mentor?._id.equals(booking.mentor))

    if (!mine) {
        throw new AppError(404, "Booking Not Found")
    }

    return booking

}

export const createBooking = async (req, res) => {


    const { mentorId, slotId, question } = req.body

    const text = typeof question === 'string' ? question.trim() : ""

    if (!mongoose.isValidObjectId(mentorId) || !mongoose.isValidObjectId(slotId)) {
        throw new AppError(400, "Invalid Mentor Or SLot Id")
    }

    if (!text || text.length > 1000) {
        throw new AppError(400, "Question Must be 1 to 1000 character")
    }

    const _id = new mongoose.Types.ObjectId()

    const mentor = await holdSlot(mentorId, slotId, _id);

    if (!mentor) {
        throw new AppError(409, "This slot is not available")
    }

    const { amount, currency } = mentor.price

    const order = await razorpay().orders.create({
        amount,
        currency,
        receipt: String(_id)
    })

    const booking = await createBookingRecord({
        _id,
        student: req.user.id,
        mentor: mentor._id,
        slotId,
        startAt: mentor.slots.id(slotId).startAt,
        question: text,
        amount,
        currency,
        orderId: order.id

    })

    return sendSuccess(res, 201, 'Order created', { booking, orderId: order.id, keyId: env.razorpay.apiKeyId })


}


export const verifyPayment = async (req, res) => {

    const { razorpay_order_id: orderId, razorpay_payment_id: paymentId, razorpay_signature: signature } = req.body


    const expected = createHmac('sha256', env.razorpay.secretKey).update(`${orderId}|${paymentId}`).digest("hex")

    const given = Buffer.from(String(signature))

    if (given.length !== expected.length || !timingSafeEqual(given, Buffer.from(expected))) {
        throw new AppError(400, "Payment verification failed")
    }

    let booking = await findByOrder(String(orderId), req.user.id)

    if (!booking) {
        throw new AppError(404, "Booking Not Found")
    }

    if (booking.status === 'pending') {

        const held = await confirmSlot(booking.mentor, booking.slotId, booking._id)

        const next = held ? "confirmed" : "refund due"

        booking = (await moveStatus(booking._id, 'pending', next, { paymentId })) ?? (await findById(booking._id))
    }
    return sendSuccess(res, 200, `Booking ${booking.status}`, booking)

}