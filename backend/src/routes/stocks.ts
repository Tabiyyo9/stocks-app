import { Router, Response } from 'express';
import { db } from '../db';
import { stocks, materials } from '../db/schema';
import { requireAuth, AuthenticatedRequest } from '../middlewares/auth';
import { eq, and, inArray } from 'drizzle-orm';

const router = Router();

// GET /api/stocks
router.get('/', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
        if (!req.user) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }

        let queryConditions = undefined;

        // Plant isolation for cs_user
        if (req.user.role === 'cs_user') {
            const requestedPlant = req.query.plant as string;

            if (requestedPlant) {
                // Check if the requested plant is within their allowed boundaries
                if (!req.user.allowedPlants.includes(requestedPlant)) {
                    res.status(403).json({ error: 'Forbidden: You do not have access to this plant' });
                    return;
                }
                queryConditions = eq(stocks.plant, requestedPlant);
            } else {
                // If no specific plant requested, default to all their mapped plants
                // Drizzle handles empty array safely? Actually inArray with empty array throws error.
                if (req.user.allowedPlants.length === 0) {
                    res.status(403).json({ error: 'Forbidden: No plants assigned to this user' });
                    return;
                }
                queryConditions = inArray(stocks.plant, req.user.allowedPlants);
            }
        } else if (req.user.role === 'admin') {
            const requestedPlant = req.query.plant as string;
            if (requestedPlant) {
                queryConditions = eq(stocks.plant, requestedPlant);
            }
        }

        // A complete implementation would join stocks with materials
        const results = await db.select({
            id: stocks.id,
            plant: stocks.plant,
            currentQty: stocks.currentQty,
            safetyStockPct: stocks.safetyStockPct,
            stockProduksi: stocks.stockProduksi,
            leadTimeDays: stocks.leadTimeDays,
            materialId: stocks.materialId,
            materialDesc: materials.description,
            category: materials.category,
            line: materials.line,
            variant: materials.variant
        })
            .from(stocks)
            .leftJoin(materials, eq(stocks.materialId, materials.id))
            .where(queryConditions);

        res.status(200).json(results);

    } catch (error) {
        console.error('Error fetching stocks:', error);
        res.status(500).json({ error: 'Failed to fetch stocks' });
    }
});

export default router;
