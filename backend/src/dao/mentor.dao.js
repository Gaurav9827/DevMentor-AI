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