import { Router, Response } from 'express';
import { db } from '../db';
import { materials } from '../db/schema';
import { requireAuth } from '../middlewares/auth';
import { eq } from 'drizzle-orm';

const router = Router();

// GET /api/materials/cascade
router.get('/cascade', requireAuth, async (req, res: Response) => {
    try {
        const allMaterials = await db.select().from(materials).where(eq(materials.isActive, true));

        // Grouping logic for cascading dropdowns (Category -> Line -> Variant -> Material)
        // Simplified return for the frontend to process, or processed here.
        res.status(200).json(allMaterials);
    } catch (error) {
        console.error('Error fetching materials:', error);
        res.status(500).json({ error: 'Failed to fetch materials' });
    }
});

export default router;
