import { Router, Response } from 'express';
import { db } from '../db';
import { transactions, stocks, materials } from '../db/schema';
import { requireAuth, AuthenticatedRequest } from '../middlewares/auth';
import { eq, and } from 'drizzle-orm';
import { calculateShift } from '../utils/shiftCalc';

const router = Router();

// POST /api/transactions
router.post('/', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    try {
        if (!req.user) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }

        const {
            clientTxnId,
            materialId,
            plant, // Explicit plant payload required for multi-plant users
            trxType,
            qtyUsed,
            offlineTimestamp,
            notes // optional
        } = req.body;

        // Input Validation
        if (!clientTxnId || !materialId || !plant || !trxType || qtyUsed === undefined || qtyUsed === null) {
            res.status(400).json({ error: 'Missing required fields' });
            return;
        }

        if (req.user.role === 'cs_user' && !req.user.allowedPlants.includes(plant)) {
            res.status(403).json({ error: 'Forbidden: You do not have access to process transactions for this plant' });
            return;
        }

        if (trxType !== 'withdrawal' && trxType !== 'restock') {
            res.status(400).json({ error: 'Invalid trxType. Must be withdrawal or restock' });
            return;
        }

        if (qtyUsed <= 0 || !Number.isInteger(qtyUsed)) {
            res.status(400).json({ error: 'qtyUsed must be a positive integer' });
            return;
        }

        const offlineDate = offlineTimestamp ? new Date(offlineTimestamp) : new Date();
        const shift = calculateShift(offlineDate);

        // --- Database Transaction for Atomicity & No-Negative Protection ---
        // We use db.transaction() to ensure everything passes or everything fails.
        const result = await db.transaction(async (tx) => {
            // 1. Idempotency Check
            const existingTxn = await tx.select().from(transactions).where(eq(transactions.clientTxnId, clientTxnId)).limit(1);
            if (existingTxn.length > 0) {
                // If it exists, return the existing transaction as a success to the client (idempotency)
                return { status: 409, body: { error: 'Transaction already processed', transaction: existingTxn[0] } };
            }

            // 2. Fetch required stock and material data
            // Since Drizzle does not yet strictly support SELECT FOR UPDATE across all dialects via fluent API 
            // easily without raw queries, we enforce race-condition safety by validating logic inside this block
            // and relying on PostgreSQL's constraint / isolation if isolation level is set, or raw queries if needed.
            // For now, we perform a standard fetch, calculate, and we will update with a condition.
            const stockRecord = await tx.select().from(stocks)
                .where(
                    and(
                        eq(stocks.materialId, materialId),
                        eq(stocks.plant, plant) // Strict isolation based on validated input plant
                    )
                ).limit(1);

            if (stockRecord.length === 0) {
                return { status: 404, body: { error: 'Stock record not found for this material/plant' } };
            }

            const currentStock = stockRecord[0];

            // 3. Validation & Atomic Calculation
            let newQty = currentStock.currentQty;
            if (trxType === 'withdrawal') {
                if (currentStock.currentQty < qtyUsed) {
                    return { status: 400, body: { error: `Insufficient stock. Have: ${currentStock.currentQty}, Need: ${qtyUsed}` } };
                }
                newQty -= qtyUsed;
            } else if (trxType === 'restock') {
                newQty += qtyUsed;
            }

            // Fetch Material Snapshot data
            const materialRecord = await tx.select().from(materials).where(eq(materials.id, materialId)).limit(1);
            const matSnapshot = materialRecord.length > 0 ? JSON.stringify(materialRecord[0]) : '{}';

            // 4. Update Stock atomically using exact condition ensuring currentQty hasn't mutated under us
            const updateResult = await tx.update(stocks)
                .set({ currentQty: newQty, updatedAt: new Date() })
                .where(
                    and(
                        eq(stocks.id, currentStock.id),
                        eq(stocks.currentQty, currentStock.currentQty) // Optimistic Locking
                    )
                )
                .returning();

            if (updateResult.length === 0) {
                // The stock was modified by another transaction exactly between our select and update.
                // Rollback this transaction.
                throw new Error('Concurrent modification detected. Please try again.');
            }

            // 5. Insert Transaction Ledger Record
            const insertResult = await tx.insert(transactions).values({
                clientTxnId,
                userId: req.user!.id,
                materialId,
                trxType,
                qtyUsed,
                shift,
                offlineTimestamp: offlineDate,
                materialSnapshot: matSnapshot,
                plantSnapshot: plant,
                notes: notes || null
            }).returning();

            return { status: 201, body: insertResult[0] };
        });

        // 6. Return response
        res.status(result.status).json(result.body);

    } catch (error: any) {
        console.error('Transaction Error:', error);
        // Handle custom lock error
        if (error.message === 'Concurrent modification detected. Please try again.') {
            res.status(409).json({ error: error.message });
            return;
        }
        res.status(500).json({ error: 'Failed to process transaction' });
    }
});

export default router;
