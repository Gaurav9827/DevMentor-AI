import mentorModel from "../model/mentor.model.js";


export const findMentorByUser = async (user) => {
    return mentorModel.findOne({ user }).populate('user', 'name');
};

export const upsertMentor = async (user, data) => {
    return mentorModel.findOneAndUpdate(
        { user },
        { $set: data },
        {
            upsert: true,
            new: true,
            runValidators: true
        }
    ).populate('user', 'name');
};



export const addSlots = async (user, startAt) => {

    return await mentorModel.findOneAndUpdate({ user, 'slots.startAt': { $ne: startAt } },
        { $push: { slots: { startAt } } },
        { new: true, runValidators: true }
    )
}


export const holdSlot = (mentorId, slotId, bookingId) => {

    const date = new Date()

    return mentorModel.findOneAndUpdate(
        {
            _id: mentorId,
            status: "approved",
            slots: {
                $elemMatch: {
                    _id: slotId,
                    isBooked: false,
                    startAt: { $gt: date },
                    $or: [{ heldUntil: null }, { heldUntil: { $lt: date } }],
                }
            }
        }, {
        $set: {
            'slots.$.heldBy': bookingId,
            'slots.$.heldUntil': new Date(date.getTime() + 10 * 60 * 1000)
        }
    },
        {
            new: true
        }
    )

}


export const confirmSlot = (mentorId, slotId, bookingId) => {
    return mentorModel.findOneAndUpdate(
        {
            _id: mentorId,
            slots:
            {
                $elemMatch:
                {
                    _id: slotId,
                    heldBy: bookingId
                }
            }
        },
        { $set: { 'slots.$.isBooked': true } },
        { new: true }
    )
}



export const releaseSlot = (mentorId, slotId, bookingId) =>
    mentorModel.findOneAndUpdate(
        { _id: mentorId, slots: { $elemMatch: { _id: slotId, heldBy: bookingId } } },
        { $set: { 'slots.$.isBooked': false }, $unset: { 'slots.$.heldBy': 1, 'slots.$.heldUntil': 1 } }
    );


export const removeSlot = (user, slotId) =>
    mentorModel.findOneAndUpdate(
        { user, slots: { $elemMatch: { _id: slotId, isBooked: false } } },
        { $pull: { slots: { _id: slotId } } },
        { new: true }
    );


export const listApproved = (skill) => {
    const filter = { status: 'approved' };
    if (skill) filter.skills = skill;
    return mentorModel.find(filter).select('-email -slots.heldBy -slots.heldUntil').populate('user', 'name');
};


export const findApprovedById = (id) =>
    mentorModel.findOne({ _id: id, status: 'approved' })
        .select('-email -slots.heldBy -slots.heldUntil')
        .populate('user', 'name');


export const listPending = () => {
    return mentorModel.find({ status: 'pending' }).populate("user", "name email")
}


export const setStatus = (id, status) => {
    return mentorModel.findByIdAndUpdate(id, { status }, { returnDocument: 'after' })
}


