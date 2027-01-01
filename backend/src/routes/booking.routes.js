import { Router } from "express"
import { requireAuth } from "../middleware/auth.middleware.js"
import { authorize } from "../middleware/authorized.middleware.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import { createBooking, verifyPayment } from "../controller/booking.controller.js"


const router = Router()

router.use(requireAuth)


router.post('/', authorize('student'), asyncHandler(createBooking))
router.post('/verify', authorize('student'), asyncHandler(verifyPayment));

export default router