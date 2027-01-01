import mongoose from "mongoose"
import { AppError } from "../utils/AppError.js"
import { createBookingRecord, findById, findByOrder, listBooking, moveStatus } from "../dao/booking.dao.js"
import { confirmSlot, findMentorByUser, holdSlot, releaseSlot } from "../dao/mentor.dao.js"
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


export const myBooking = async (req, res) => {

    let filter = { student: req.user.id }

    if (req.user.role === 'mentor') {
        const mentor = await findMentorByUser(req.user.id)
        if (!mentor) {
            return sendSuccess(res, 200, "Booking Fetched", [])
        }
        filter = { mentor: mentor_id, status: { $ne: 'pending' } }
    }

    return sendSuccess(res, 200, "Boooking Fetched", await listBooking(filter))
}


export const getBooking = async (req, res) => {
    return sendSuccess(res, 200, "Booking Fetched", await getOwnBooking(req))


}



export const completeBooking = async (req, res) => {

    const booking = await getOwnBooking(req)

    if (booking.startAt > new Date()) {
        throw new AppError(400, "Session has not started yet")
    }
    const done = await moveStatus(booking._id, 'confirmed', 'completed')

    if (!done) {
        throw new AppError(409, "Only a confirmed booking can be completed")
    }

    return sendSuccess(res, 200, 'Session completed', done)
}



export const cancelBooking = async (req, res) => {

    const booking = getOwnBooking(req)
    if (req.user.role === 'student' && booking.startAt <= new Date()) {
        throw new AppError(400, "Sesssion has already started")
    }

    const locked = await moveStatus(booking._id, "confirmed", "refund_due")
    if (!locked) throw new AppError(409, 'This booking cannot be cancelled');


    await razorpay().payments.refund(locked.paymentId, { amount: locked.amount })

    const refund = moveStatus(locked._id, 'refund_due', 'refunded')

    await releaseSlot(locked.mentor, locked.slotId, locked._id)

    return sendSuccess(res, 200, 'Booking cancelled and refund started', refunded);

}


