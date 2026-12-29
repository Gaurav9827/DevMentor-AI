import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/authorized.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { pendingMentor, reviewMentor } from '../controller/admin.controller.js';

const router = Router();
router.use(requireAuth, authorize('admin'));

router.get('/mentors/pending', asyncHandler(pendingMentor));
router.patch('/mentors/:id', asyncHandler(reviewMentor));

export default router;