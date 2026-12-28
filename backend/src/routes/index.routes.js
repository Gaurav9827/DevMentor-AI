import { Router } from "express"
import authRoutes from "./auth.Routes.js"
import mentorRoutes from "./mentor.routes.js"

const router = Router()


router.use("/auth", (_req, res, next) => {
    res.set("Cache-Control", 'no-store')
    next()
}, authRoutes)


router.use("/mentor", mentorRoutes)


export default router