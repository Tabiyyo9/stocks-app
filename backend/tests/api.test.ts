import { describe, it, expect, vi, beforeEach } from 'vitest';
import request from 'supertest';
import jwt from 'jsonwebtoken';

const mocks = vi.hoisted(() => {
    let authResult: any[] = [];
    let endpointResult: any[] = [];
    return {
        getAuth: () => authResult,
        setAuth: (r: any[]) => { authResult = r; },
        getEndpoint: () => endpointResult,
        setEndpoint: (r: any[]) => { endpointResult = r; }
    };
});

vi.mock('../src/db', () => ({
    db: {
        select: vi.fn().mockReturnThis(),
        from: vi.fn().mockReturnThis(),
        leftJoin: vi.fn().mockReturnThis(),
        where: vi.fn().mockImplementation(() => ({
            limit: vi.fn().mockImplementation(() => Promise.resolve(mocks.getAuth())),
            then: function (resolve: any) { resolve(mocks.getEndpoint()); }
        })),
    }
}));

import { db } from '../src/db';
import app from '../src/index';

const MOCK_JWT_SECRET = 'test-secret';
process.env.JWT_SECRET = MOCK_JWT_SECRET;
process.env.NODE_ENV = 'test';

const mockAdminUser = { id: 'user-1', email: 'admin@test.com', role: 'admin', plant: 'P1', isActive: true };
const mockCsUser = { id: 'user-2', email: 'cs@test.com', role: 'cs_user', plant: 'P1', isActive: true };

describe('API Auth & Core Endpoints', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mocks.setAuth([]);
        mocks.setEndpoint([]);
    });

    const getValidToken = (email: string) => jwt.sign({ sub: 'uuid', email }, MOCK_JWT_SECRET);

    describe('Auth Middleware', () => {
        it('returns 401 when no token provided', async () => {
            const res = await request(app).get('/api/materials/cascade');
            expect(res.status).toBe(401);
            expect(res.body.error).toBe('Missing or invalid authorization header');
        });

        it('returns 401 on invalid token', async () => {
            const res = await request(app)
                .get('/api/materials/cascade')
                .set('Authorization', 'Bearer invalidtoken');
            expect(res.status).toBe(401);
        });
    });

    describe('GET /api/materials/cascade', () => {
        it('returns materials array when auth is valid', async () => {
            mocks.setAuth([mockCsUser]);
            mocks.setEndpoint([{ id: 'mat-1', category: 'A' }]);

            const token = getValidToken(mockCsUser.email);
            const res = await request(app)
                .get('/api/materials/cascade')
                .set('Authorization', `Bearer ${token}`);

            expect(res.status).toBe(200);
            expect(Array.isArray(res.body)).toBe(true);
            expect(res.body[0].id).toBe('mat-1');
        });
    });

    describe('GET /api/stocks', () => {
        it('allows admin to query everything', async () => {
            mocks.setAuth([mockAdminUser]);
            mocks.setEndpoint([{ id: 'stock-1', plant: 'P2' }]);

            const token = getValidToken(mockAdminUser.email);
            const res = await request(app)
                .get('/api/stocks')
                .set('Authorization', `Bearer ${token}`);

            expect(res.status).toBe(200);
        });

        it('allows cs_user to access their own plant data', async () => {
            mocks.setAuth([mockCsUser]);
            mocks.setEndpoint([{ id: 'stock-1', plant: 'P1' }]);

            const token = getValidToken(mockCsUser.email);
            const res = await request(app)
                .get('/api/stocks')
                .set('Authorization', `Bearer ${token}`);

            expect(res.status).toBe(200);
        });

        it('forbids cs_user from accessing other plant data', async () => {
            mocks.setAuth([mockCsUser]);
            const token = getValidToken(mockCsUser.email);
            const res = await request(app)
                .get('/api/stocks?plant=P2')
                .set('Authorization', `Bearer ${token}`);

            expect(res.status).toBe(403);
            expect(res.body.error).toBe('Forbidden: Cannot access other plant data');
        });
    });
});
