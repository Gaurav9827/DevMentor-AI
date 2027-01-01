import { Router } from "express"
import authRoutes from "./auth.Routes.js"
import mentorRoutes from "./mentor.routes.js"
import adminRoutes from './admin.routes.js';
import bookingRoutes from './booking.routes.js'
 
const router = Router()


router.use("/auth", (_req, res, next) => {
    res.set("Cache-Control", 'no-store')
    next()
}, authRoutes)


router.use("/mentor", mentorRoutes)


router.use("/admin", adminRoutes)

router.use("/bookings",bookingRoutes)


export default router