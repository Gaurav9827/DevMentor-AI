import { findMentorByUser, upsertMentor } from "../dao/mentor.dao.js"
import { AppError } from "../utils/AppError.js"
import { sendSuccess } from "../utils/apiResponse.js"


export const saveMentorProfile = async (req, res) => {
    const { bio, skills, price } = req.body;

    const mentor = await upsertMentor(req.user.id, {
        bio,
        skills,
        price: {
            amount: price.amount,
            currency: price.currency || "INR",
        },
    });

    return sendSuccess(res, 200, 'Mentor profile saved', mentor);
};

export const getMentorProfile = async (req, res) => {
    const mentor = await findMentorByUser(req.user.id);

    if (!mentor) {
        throw new AppError(404, 'Mentor profile not found');
    }

    return sendSuccess(res, 200, 'Mentor profile retrieved', mentor);
};

