import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';

// Setup Mock Store
const mockStore = vi.hoisted(() => {
    let callIndex = 0;
    let authRes: any[] = [];
    let sequenceRes: any[][] = [];
    let updateRes: any[] = [];
    let insertRes: any[] = [];

    return {
        reset: () => { callIndex = 0; authRes = []; sequenceRes = []; updateRes = []; insertRes = []; },
        setAuth: (val: any[]) => authRes = val,
        getAuth: () => authRes,

        setSequence: (val: any[][]) => sequenceRes = val,
        nextInSequence: () => {
            if (callIndex < sequenceRes.length) {
                return sequenceRes[callIndex++];
            }
            return [];
        },

        setUpdate: (val: any[]) => updateRes = val,
        getUpdate: () => updateRes,

        setInsert: (val: any[]) => insertRes = val,
        getInsert: () => insertRes,
    };
});

// Mock the DB
vi.mock('../src/db', () => {
    const mDb = {
        select: vi.fn(),
        from: vi.fn(),
        leftJoin: vi.fn(),
        where: vi.fn(),
        limit: vi.fn(),
        update: vi.fn(),
        set: vi.fn(),
        returning: vi.fn(),
        insert: vi.fn(),
        values: vi.fn(),
        transaction: vi.fn(async (cb) => {
            const txMock = {
                select: vi.fn().mockReturnThis(),
                from: vi.fn().mockReturnThis(),
                where: vi.fn().mockReturnThis(),
                limit: vi.fn().mockImplementation(() => Promise.resolve(mockStore.nextInSequence())),
                update: vi.fn().mockReturnThis(),
                set: vi.fn().mockReturnThis(),
                returning: vi.fn().mockImplementation(() => Promise.resolve(mockStore.getUpdate())),
                insert: vi.fn().mockReturnThis(),
                values: vi.fn().mockReturnThis(),
            };
            txMock.values = vi.fn().mockImplementation(() => ({
                returning: vi.fn().mockImplementation(() => Promise.resolve(mockStore.getInsert()))
            }));
            return cb(txMock);
        })
    };

    mDb.select.mockReturnThis();
    mDb.from.mockReturnThis();
    mDb.where.mockReturnValue({
        limit: vi.fn().mockImplementation(() => Promise.resolve(mockStore.getAuth()))
    });

    return { db: mDb };
});

import app from '../src/index';

const MOCK_JWT_SECRET = 'test-secret';
process.env.JWT_SECRET = MOCK_JWT_SECRET;
process.env.NODE_ENV = 'test';

const mockCsUser = { id: 'user-2', email: 'cs@test.com', role: 'cs_user', allowedPlants: ['P1', 'P2'], isActive: true };

describe('POST /api/transactions', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockStore.reset();
        mockStore.setAuth([mockCsUser]);
    });

    const getValidToken = () => jwt.sign({ sub: 'uuid', email: mockCsUser.email }, MOCK_JWT_SECRET);

    it('returns 400 on missing required fields', async () => {
        const res = await request(app)
            .post('/api/transactions')
            .set('Authorization', `Bearer ${getValidToken()}`)
            .send({});
        expect(res.status).toBe(400);
        expect(res.body.error).toBe('Missing required fields');
    });

    it('returns 400 on invalid qty', async () => {
        const res = await request(app)
            .post('/api/transactions')
            .set('Authorization', `Bearer ${getValidToken()}`)
            .send({ clientTxnId: '1', materialId: '2', plant: 'P1', trxType: 'withdrawal', qtyUsed: -5, offlineTimestamp: new Date().toISOString() });
        expect(res.status).toBe(400);
        expect(res.body.error).toBe('qtyUsed must be a positive integer');
    });

    it('returns 409 idempotency if clientTxnId exists', async () => {
        // Sequence: 1. Idempotency Check returns an item
        mockStore.setSequence([
            [{ id: 'existing-txn-1' }]
        ]);

        const res = await request(app)
            .post('/api/transactions')
            .set('Authorization', `Bearer ${getValidToken()}`)
            .send({ clientTxnId: '1', materialId: '2', plant: 'P1', trxType: 'withdrawal', qtyUsed: 5, offlineTimestamp: new Date().toISOString() });

        expect(res.status).toBe(409);
        expect(res.body.error).toBe('Transaction already processed');
    });

    it('returns 400 insufficient stock on withdrawal', async () => {
        // Sequence: 1. Idempotency (empty), 2. Stock Lookup (qty: 2)
        mockStore.setSequence([
            [],
            [{ id: 'stock-1', currentQty: 2 }]
        ]);

        const res = await request(app)
            .post('/api/transactions')
            .set('Authorization', `Bearer ${getValidToken()}`)
            .send({ clientTxnId: '1', materialId: '2', plant: 'P1', trxType: 'withdrawal', qtyUsed: 5, offlineTimestamp: new Date().toISOString() });

        expect(res.status).toBe(400);
        expect(res.body.error).toContain('Insufficient stock');
    });

    it('returns 201 on successful atomic withdrawal', async () => {
        // Sequence: 1. Idempotency (empty), 2. Stock (qty: 10), 3. Material Snapshot (mock mat)
        mockStore.setSequence([
            [],
            [{ id: 'stock-1', currentQty: 10 }],
            [{ id: 'abc-mat', description: 'Snapshot Data' }]
        ]);
        mockStore.setUpdate([{ id: 'stock-1', currentQty: 5 }]);
        mockStore.setInsert([{ id: 'new-txn-1', qtyUsed: 5 }]);

        const res = await request(app)
            .post('/api/transactions')
            .set('Authorization', `Bearer ${getValidToken()}`)
            .send({ clientTxnId: '123-uuid', materialId: 'abc-mat', plant: 'P1', trxType: 'withdrawal', qtyUsed: 5, offlineTimestamp: new Date().toISOString() });

        expect(res.status).toBe(201);
        expect(res.body.id).toBe('new-txn-1');
    });

    it('returns 409 on concurrent race modification', async () => {
        // Sequence: 1. Idempotency (empty), 2. Stock (qty: 10), 3. Material Snapshot (mock mat)
        mockStore.setSequence([
            [],
            [{ id: 'stock-1', currentQty: 10 }],
            [{ id: 'abc-mat', description: 'Snapshot Data' }]
        ]);
        // Update returns empty simulating 0 rows updated (lock failed)
        mockStore.setUpdate([]);

        const res = await request(app)
            .post('/api/transactions')
            .set('Authorization', `Bearer ${getValidToken()}`)
            .send({ clientTxnId: '123-uuid', materialId: 'abc-mat', plant: 'P1', trxType: 'withdrawal', qtyUsed: 5, offlineTimestamp: new Date().toISOString() });

        expect(res.status).toBe(409);
        expect(res.body.error).toBe('Concurrent modification detected. Please try again.');
    });
});
