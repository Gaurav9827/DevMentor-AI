import mongoose from "mongoose";
import { addSlots, findApprovedById, findMentorByUser, listApproved, removeSlot, upsertMentor } from "../dao/mentor.dao.js"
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

export const createSlots = async (req, res) => {

    const startAt = new Date(req.body?.startAt)

    if (!(startAt > new Date())) {
        throw new AppError(400, "Sessions start at future date ")
    }

    const mentor = await addSlots(req.user.id, startAt)

    if (!mentor) {
        throw new AppError(409, 'Create your profile first, or this slot already exists');
    }

    return sendSuccess(res, 201, 'Slot added Succesfully ', mentor)
}

export const deleteSlot = async (req, res) => {
    const { slotId } = req.params;
    if (!mongoose.isValidObjectId(slotId)) throw new AppError(400, 'Invalid slot id');

    const mentor = await removeSlot(req.user.id, slotId);
    if (!mentor) throw new AppError(404, 'Slot not found or already booked');

    return sendSuccess(res, 200, 'Slot removed successfully', mentor);
};


export const getMentor = async (req, res) => {

    const skill = req.query.skill ? String(req.query.skill).toLowerCase().trim() : '';

    return sendSuccess(res, 200, 'Mentors fetched', await listApproved(skill));

}

export const getMentorById = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) throw new AppError(400, 'Invalid id');

  const mentor = await findApprovedById(id);
  if (!mentor) throw new AppError(404, 'Mentor not found');
  return sendSuccess(res, 200, 'Mentor fetched', mentor);
};
