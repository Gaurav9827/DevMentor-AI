import { Router } from "express"
import { rateLimit } from "express-rate-limit"
import { AppError } from "../utils/AppError.js"
import { loginValidator, registerValidator } from "../validator/authvalidator.js"
import { validate, validateLogin } from "../middleware/validate.middleware.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import { googleCallback, login, logout, me, refresh, register, selectRole } from "../controller/auth.controller.js"
import { requireAuth } from "../middleware/auth.middleware.js"
import passport from "../config/passport.js"


const router = Router()

const credientialsLimiter = rateLimit({
    windowMs: 15 * 60 * 100,
    limit: 30,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    handler: (_req, _res, next) => next(new AppError(429, 'Too many attempts. Try again in 15 minutes.')),

})




router.post("/register", credientialsLimiter, registerValidator, validate, asyncHandler(register))
router.post("/login", credientialsLimiter, loginValidator, validateLogin, asyncHandler(login))

router.post('/refresh', asyncHandler(refresh));
router.post('/logout', asyncHandler(logout));

router.get('/me', requireAuth, asyncHandler(me));

router.get('/google',
    passport.authenticate('google', {
        scope: ['profile', 'email'],
        prompt: 'select_account',
        session: false,
    })
);

router.get('/google/callback',
    (req, res, next) => passport.authenticate('google', { session: false },
        (error, user) => {
            if (error) return next(error);
            if (!user) return next(new AppError(401, 'Google authentication failed'));
            req.user = user;
            next();
        })(req, res, next),
    asyncHandler(googleCallback));

router.patch('/role', requireAuth, asyncHandler(selectRole));


export default router