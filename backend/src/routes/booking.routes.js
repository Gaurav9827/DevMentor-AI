import { Router } from "express"
import { requireAuth } from "../middleware/auth.middleware.js"
import { authorize } from "../middleware/authorized.middleware.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import { cancelBooking, completeBooking, createBooking, getBooking, myBooking, verifyPayment } from "../controller/booking.controller.js"


const router = Router()

router.use(requireAuth)


router.post('/', authorize('student'), asyncHandler(createBooking))
router.post('/verify', authorize('student'), asyncHandler(verifyPayment));


router.get('/', authorize('student', 'mentor'), asyncHandler(myBooking));
router.get('/:id', authorize('student', 'mentor'), asyncHandler(getBooking));
router.patch('/:id/complete', authorize('mentor'), asyncHandler(completeBooking));
router.patch('/:id/cancel', authorize('student', 'mentor'), asyncHandler(cancelBooking));


export default router