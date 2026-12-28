import { Router } from "express"
import { requireAuth } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/authorized.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { mentorProfileValidator, mentorSlotValidator } from "../validator/mentor.validator.js";
import { createSlots, deleteSlot, getMentor, getMentorById, getMentorProfile, saveMentorProfile } from "../controller/mentor.controller.js";


const router = Router()



router.get('/me', requireAuth, authorize('mentor'), asyncHandler(getMentorProfile));
router.put('/me', requireAuth, authorize('mentor'), mentorProfileValidator, validate, asyncHandler(saveMentorProfile));

router.post("/me/slots", requireAuth, authorize('mentor'), mentorSlotValidator, validate, asyncHandler(createSlots))
router.delete('/me/slots/:slotId', requireAuth, authorize('mentor'), asyncHandler(deleteSlot));


router.get('/', asyncHandler(getMentor));
router.get('/:id', asyncHandler(getMentorById));

export default router