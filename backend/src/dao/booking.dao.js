import bookingModel from "../model/booking.model.js";


export const createBookingRecord = (data) => {
    return bookingModel.create(data)
};

export const findById = (id) => {
    return bookingModel.findById(id)
}

export const findByOrder = (orderId, student) => {
    return bookingModel.findOne({ orderId, student })
}


export const listBooking = (filter) => {

    return bookingModel.find(filter).sort({ startAt: -1 })

}

export const moveStatus = (id, from, to, extra) => {
    return bookingModel.findOneAndUpdate({ _id: id, status: from }, { status: to, ...extra }, { returnDocument: 'after' })
}



