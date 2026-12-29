
import mongoose from "mongoose"
import Mentor from '../model/mentor.model.js';
import { listPending, setStatus } from "../dao/mentor.dao.js"
import { sendSuccess } from "../utils/apiResponse.js"
import { AppError } from '../utils/AppError.js';


export const pendingMentor = async (req, res) => {

    const mentors = await listPending();
    return sendSuccess(res, 200, 'Pending Mentor fetched', mentors)
}


export const reviewMentor = async (req, res) => {

    const { id } = req.params
    const { status } = req.body

    if (!mongoose.isValidObjectId(id)) {
        throw new AppError(400, 'Invalid ID')
    }

    if (!['approved', 'rejected'].includes(status)) {
        throw new AppError(400, 'Status must be approved or rejected');
    }


    const mentor = await setStatus(id, status)

    if (!mentor) throw new AppError(404, 'Mentor not found');

    return sendSuccess(res, 200, `Mentor ${status}`, mentor)
}