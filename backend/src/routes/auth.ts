import { Router, Response } from 'express';
import { requireAuth, AuthenticatedRequest } from '../middlewares/auth';

const router = Router();

// GET /api/auth/me
// Returns the currently authenticated user's profile mapped by the middleware
router.get('/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    res.status(200).json(req.user);
});

export default router;
