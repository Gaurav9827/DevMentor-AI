import { Router } from "express"
import { requireAuth } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/authorized.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { mentorProfileValidator } from "../validator/mentor.validator.js";
import { getMentorProfile, saveMentorProfile } from "../controller/mentor.controller.js";


const router = Router()



router.get('/me', requireAuth, authorize('mentor'), asyncHandler(getMentorProfile));
router.put('/me', requireAuth, authorize('mentor'), mentorProfileValidator, validate, asyncHandler(saveMentorProfile));




export default router